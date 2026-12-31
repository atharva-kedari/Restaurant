import { ObjectId } from "mongodb";
import { changeFor } from "./cash";
import { getClient, getDb } from "./db";
import { snapshot } from "./order-rules";
import { expireUnpaid, OrderError, type Order } from "./orders";
import { bill, priceOrder } from "./pricing";
import { type QuoteRequestLine } from "./quote";
import type { MenuItem } from "./sample-menu";

/** Only what a cashier needs: no customer ID or mobile number. */
const visible = { userId: 0, linkedUserId: 0, linkedAt: 0, counterMobile: 0, idempotencyKey: 0 } as const;
const orders = async () => (await getDb()).collection<Order>("orders");

export async function lookup(number: string) {
  await expireUnpaid();
  const reserved = await (await getDb()).collection<{ _id: string; orderId: ObjectId }>("activeOrderNumbers").findOne({ _id: number });
  const order = reserved && (await (await orders()).findOne({ _id: reserved.orderId }, { projection: visible }));
  if (!order) throw new OrderError("No active order has that number", 404);
  return order;
}

export async function editOrder(id: string, lines: QuoteRequestLine[], expectedPaise: number, menu: MenuItem[], code?: string) {
  const quote = await priceOrder(menu, lines, code);
  const problem = quote.lines.find((l) => l.error);
  if (problem) throw new OrderError(problem.error!);
  if (quote.couponError) throw new OrderError(quote.couponError);
  if (quote.totalPaise !== expectedPaise) throw new OrderError("Prices have changed. Check the ticket.");
  const result = await (await orders()).updateOne({ _id: new ObjectId(id), status: "Awaiting Payment" },
    { $set: { lines, items: snapshot(quote.lines, lines), ...bill(quote) }, ...(!quote.couponCode && { $unset: { couponCode: "" } }) });
  if (!result.matchedCount) throw new OrderError("This order can no longer be edited");
}

export async function confirmCash(id: string, expectedPaise: number, receivedPaise: number, cashierId: ObjectId) {
  if (receivedPaise < expectedPaise) throw new OrderError("Cash received is less than the total", 400);
  const db = await getDb();
  const collection = await orders();
  const _id = new ObjectId(id);
  const changePaise = changeFor(expectedPaise, receivedPaise);
  const paidAt = new Date();
  await (await getClient()).withSession((session) => session.withTransaction(async () => {
    // Matching on status and total stops double payment and paying a ticket that just changed.
    const result = await collection.updateOne({ _id, status: "Awaiting Payment", totalPaise: expectedPaise, expiresAt: { $gt: paidAt } },
      { $set: { status: "Confirmed", paymentStatus: "Paid", paidAt, receivedPaise, changePaise } }, { session });
    if (!result.modifiedCount) throw new OrderError("Already paid, changed or expired. Look it up again.");
    await db.collection("payments").insertOne({ orderId: _id, amountPaise: expectedPaise, receivedPaise, changePaise, cashierId, paidAt }, { session });
  }));
  const order = await collection.findOne({ _id }, { projection: visible });
  return { order: order!, receivedPaise, changePaise };
}
