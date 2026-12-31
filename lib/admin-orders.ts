import { ObjectId } from "mongodb";
import { z } from "zod";
import { getClient, getDb } from "./db";
import { OrderError, type Order } from "./orders";
import type { Sale } from "./report";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const range = z.object({ from: day, to: day }).transform(({ from, to }) => ({
  start: new Date(`${from}T00:00:00+05:30`), end: new Date(new Date(`${to}T00:00:00+05:30`).getTime() + 86_400_000),
})).refine((r) => r.end > r.start && r.end.getTime() - r.start.getTime() <= 93 * 86_400_000);
export const filters = z.object({ source: z.enum(["", "website", "counter"]), type: z.enum(["", "Dine In", "Takeaway"]), paymentStatus: z.enum(["", "Pending", "Paid", "Refunded", "Cancelled"]) });

const orders = async () => (await getDb()).collection<Order>("orders");

export async function listAll({ start, end }: { start: Date; end: Date }, filter: z.infer<typeof filters>) {
  const chosen = Object.fromEntries(Object.entries(filter).filter(([, value]) => value));
  return (await orders()).find({ createdAt: { $gte: start, $lt: end }, ...chosen }, { projection: { userId: 0, linkedUserId: 0, counterMobile: 0, idempotencyKey: 0, lines: 0 } })
    .sort({ createdAt: -1 }).limit(200).toArray();
}

/** Cancels an unfinished order. Money already taken is recorded as refunded. */
export async function cancelOrder(id: string, reason: string, staffId: ObjectId) {
  const db = await getDb();
  const collection = await orders();
  const _id = new ObjectId(id);
  await (await getClient()).withSession((session) => session.withTransaction(async () => {
    const open = await collection.findOne({ _id, status: { $in: ["Awaiting Payment", "Confirmed", "Preparing", "Ready"] } }, { session });
    if (!open) throw new OrderError("This order is already finished or cancelled");
    await collection.updateOne({ _id }, { $set: { status: "Cancelled", paymentStatus: open.paymentStatus === "Paid" ? "Refunded" : "Cancelled", cancelReason: reason, cancelledAt: new Date() } }, { session });
    await db.collection("activeOrderNumbers").deleteOne({ orderId: _id }, { session });
    await db.collection("auditLogs").insertOne({ staffId, action: "order.cancel", target: open.number, at: new Date() }, { session });
  }));
}

export async function reportData({ start, end }: { start: Date; end: Date }) {
  const db = await getDb();
  const collection = await orders();
  const paid = await collection.find({ paymentStatus: "Paid", paidAt: { $gte: start, $lt: end } }).sort({ paidAt: 1 }).limit(20_000).toArray();
  const payments = await db.collection("payments").find({ orderId: { $in: paid.map((o) => o._id) } }).toArray();
  const staff = await db.collection("staff").find({}, { projection: { username: 1 } }).toArray();
  const items = await db.collection("menuItems").find({}, { projection: { slug: 1, categoryId: 1 } }).toArray();
  const categories = await db.collection("categories").find().toArray();
  const names = new Map(staff.map((s) => [s._id.toString(), s.username as string]));
  const cashierOf = new Map(payments.map((p) => [p.orderId.toString(), names.get(p.cashierId.toString()) ?? "unknown"]));
  const sales: Sale[] = paid.map((o) => ({ number: o.number, paidAt: o.paidAt!, source: o.source, type: o.type, totalPaise: o.totalPaise, discountPaise: o.discountPaise, items: o.items, cashier: cashierOf.get(o._id.toString()) ?? "unknown" }));
  const categoryOf = new Map(items.map((i) => [i.slug as string, (categories.find((c) => c._id.equals(i.categoryId))?.name ?? "Other") as string]));
  const now: Record<string, number> = {};
  for (const status of ["Awaiting Payment", "Preparing", "Ready"] as const) now[status] = await collection.countDocuments({ status });
  now.Completed = await collection.countDocuments({ completedAt: { $gte: start, $lt: end } });
  now.Cancelled = await collection.countDocuments({ cancelledAt: { $gte: start, $lt: end } });
  return { sales, categoryOf, counts: now };
}
