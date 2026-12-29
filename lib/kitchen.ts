import { ObjectId } from "mongodb";
import { getClient, getDb } from "./db";
import { OrderError, type Order } from "./orders";

const orders = async () => (await getDb()).collection<Order>("orders");

/** Paid, unfinished orders only. The projection leaves out customer IDs and mobile numbers. */
export async function kitchenQueue() {
  return (await orders()).find(
    { paymentStatus: "Paid", status: { $in: ["Confirmed", "Preparing", "Ready"] } },
    { projection: { number: 1, type: 1, status: 1, note: 1, paidAt: 1, "items.name": 1, "items.quantity": 1, "items.options.name": 1 } },
  ).sort({ paidAt: 1 }).limit(100).toArray();
}

export async function advance(id: string, to: "Preparing" | "Ready") {
  const from = to === "Preparing" ? "Confirmed" : "Preparing";
  const result = await (await orders()).updateOne({ _id: new ObjectId(id), status: from, paymentStatus: "Paid" }, { $set: { status: to } });
  if (!result.modifiedCount) throw new OrderError("This order has already moved. The screen will refresh.");
}

/** Hands over a ready order and frees its number, both or neither. */
export async function complete(id: string) {
  const db = await getDb();
  const collection = await orders();
  const _id = new ObjectId(id);
  await (await getClient()).withSession((session) => session.withTransaction(async () => {
    const order = await collection.findOneAndUpdate({ _id, status: "Ready" }, { $set: { status: "Completed", completedAt: new Date() } }, { session });
    if (!order) throw new OrderError("Only a ready order can be completed");
    await db.collection("activeOrderNumbers").deleteOne({ orderId: _id }, { session });
  }));
}
