import { MongoServerError, ObjectId } from "mongodb";
import { getClient, getDb } from "./db";
import { MAX_UNPAID_ORDERS, pickNumber, snapshot, UNPAID_MINUTES } from "./order-rules";
import { bill, priceOrder } from "./pricing";
import { type QuoteRequestLine } from "./quote";
import type { MenuItem } from "./sample-menu";

export class OrderError extends Error {
  constructor(message: string, public status = 409) { super(message); }
}

export type OrderInput = { type: "Dine In" | "Takeaway"; lines: QuoteRequestLine[]; expectedPaise: number; idempotencyKey: string; note?: string; couponCode?: string };
export type Order = {
  _id: ObjectId; number: string; userId: string; source: "website" | "counter"; lines?: QuoteRequestLine[]; counterMobile?: string; linkedUserId?: string; linkedAt?: Date; paidAt?: Date; completedAt?: Date; subtotalPaise?: number; discountPaise?: number; couponCode?: string; gstPercent?: number; taxPaise?: number; restaurantName?: string; gstin?: string; receivedPaise?: number; changePaise?: number; cancelledAt?: Date; cancelReason?: string; note?: string; type: OrderInput["type"];
  status: "Awaiting Payment" | "Confirmed" | "Preparing" | "Ready" | "Completed" | "Expired" | "Cancelled"; paymentStatus: "Pending" | "Paid" | "Cancelled" | "Refunded";
  items: ReturnType<typeof snapshot>; totalPaise: number; createdAt: Date; expiresAt: Date; idempotencyKey: string;
};
type Reservation = { _id: string; orderId: ObjectId };

async function collections() {
  const db = await getDb();
  return { orders: db.collection<Order>("orders"), numbers: db.collection<Reservation>("activeOrderNumbers"), users: db.collection("users") };
}

/** Expires unpaid orders and frees their numbers in one transaction. */
export async function expireUnpaid(now = new Date()) {
  const { orders, numbers } = await collections();
  await (await getClient()).withSession((session) => session.withTransaction(async () => {
    const old = await orders.find({ status: "Awaiting Payment", expiresAt: { $lte: now } }, { session }).toArray();
    if (!old.length) return;
    const ids = old.map((o) => o._id);
    await orders.updateMany({ _id: { $in: ids } }, { $set: { status: "Expired", paymentStatus: "Cancelled" } }, { session });
    await numbers.deleteMany({ orderId: { $in: ids } }, { session });
  }));
}

export async function createOrder(customer: { userId: string; phone?: string; counterMobile?: string }, input: OrderInput, menu: MenuItem[]): Promise<Order> {
  const { orders, numbers, users } = await collections();
  const counter = customer.userId.startsWith("counter:");
  const same = { userId: customer.userId, idempotencyKey: input.idempotencyKey };
  const repeat = await orders.findOne(same);
  if (repeat) return repeat;

  const quote = await priceOrder(menu, input.lines, input.couponCode);
  const problem = quote.lines.find((l) => l.error);
  if (problem) throw new OrderError(problem.error!);
  if (quote.couponError) throw new OrderError(quote.couponError);
  if (quote.totalPaise !== input.expectedPaise) throw new OrderError("Prices have changed. Please review your cart.");

  await expireUnpaid();
  if (!counter && await orders.countDocuments({ userId: customer.userId, status: "Awaiting Payment" }) >= MAX_UNPAID_ORDERS) {
    throw new OrderError("Please pay for your waiting orders first.", 429);
  }
  if (!counter) await users.updateOne({ authUserId: customer.userId },
    { $set: { verifiedPhone: customer.phone }, $setOnInsert: { createdAt: new Date() } }, { upsert: true });

  const client = await getClient();
  for (let attempt = 0; attempt < 10; attempt++) {
    const number = pickNumber(new Set((await numbers.find().toArray()).map((r) => r._id)));
    if (!number) throw new OrderError("We can’t take more orders right now. Please ask at the counter.", 503);
    const now = new Date();
    const order: Order = {
      ...same, _id: new ObjectId(), number, source: counter ? "counter" : "website", lines: input.lines, ...(input.note && { note: input.note }), ...(customer.counterMobile && { counterMobile: customer.counterMobile }), type: input.type, status: "Awaiting Payment", paymentStatus: "Pending",
      items: snapshot(quote.lines, input.lines), ...bill(quote),
      createdAt: now, expiresAt: new Date(now.getTime() + UNPAID_MINUTES * 60_000),
    };
    try {
      await client.withSession((session) => session.withTransaction(async () => {
        await numbers.insertOne({ _id: number, orderId: order._id }, { session });
        await orders.insertOne(order, { session });
      }));
      return order;
    } catch (error) {
      if (!(error instanceof MongoServerError && error.code === 11000)) throw error;
      const saved = await orders.findOne(same);
      if (saved) return saved;
    }
  }
  throw new OrderError("The counter is busy. Please try again.", 503);
}

export async function listOrders(userId: string) {
  await expireUnpaid();
  const { orders } = await collections();
  return orders.find({ $or: [{ userId }, { linkedUserId: userId }] }, { projection: { userId: 0, linkedUserId: 0, counterMobile: 0, idempotencyKey: 0 } }).sort({ createdAt: -1 }).limit(20).toArray();
}
