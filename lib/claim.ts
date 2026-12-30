import { getDb } from "./db";
import { OrderError, type Order } from "./orders";

export const CLAIM_HOURS = 24;

/**
 * Links a counter order to an account. All of these must hold: the bill's number, the account's verified mobile,
 * an order placed after the account was created, not linked already, and no older than 24 hours.
 */
export async function claimOrder(customer: { userId: string; phone: string; registeredAt: Date }, number: string, now = new Date()) {
  const orders = (await getDb()).collection<Order>("orders");
  const match = { source: "counter" as const, number, counterMobile: customer.phone, linkedUserId: { $exists: false } };
  const cutoff = new Date(now.getTime() - CLAIM_HOURS * 3_600_000);
  const since = new Date(Math.max(customer.registeredAt.getTime(), cutoff.getTime()));
  const linked = await orders.findOneAndUpdate(
    { ...match, createdAt: { $gte: since } },
    { $set: { linkedUserId: customer.userId, linkedAt: now } },
    { sort: { createdAt: -1 } },
  );
  if (linked) return;
  // Say "expired" only for an order that passes every other rule.
  const expired = await orders.findOne({ ...match, createdAt: { $gte: customer.registeredAt, $lt: cutoff } });
  if (expired) throw new OrderError("This order has expired and cannot be added.", 410);
  throw new OrderError("We couldn’t add that order. Check the number on your bill.", 404);
}
