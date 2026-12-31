import { getDb } from "./db";
import type { Coupon } from "./discount";

export type Settings = { restaurantName: string; gstPercent: number; gstin: string };
export type Offer = { title: string; text: string; active: boolean };
const defaults: Settings = { restaurantName: "Ember & Gold", gstPercent: 0, gstin: "" };

export async function getSettings(): Promise<Settings> {
  if (!process.env.MONGODB_URI) return defaults;
  const saved = await (await getDb()).collection<Settings & { _id: string }>("restaurantSettings").findOne({ _id: "main" });
  return { ...defaults, ...saved };
}

export async function findCoupon(code: string) {
  if (!process.env.MONGODB_URI) return null;
  return (await getDb()).collection<Coupon>("coupons").findOne({ code });
}

export async function activeOffers() {
  if (!process.env.MONGODB_URI) return [];
  return (await getDb()).collection<Offer>("offers").find({ active: true }, { projection: { _id: 0 } }).limit(5).toArray();
}
