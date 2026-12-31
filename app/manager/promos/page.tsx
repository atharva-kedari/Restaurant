import { getDb } from "../../../lib/db";
import type { Coupon } from "../../../lib/discount";
import { getSettings, type Offer } from "../../../lib/settings";
import { getStaff, MANAGER } from "../../../lib/staff-auth";
import { Login } from "../../cashier/login";
import { Promos } from "./promos";

export const dynamic = "force-dynamic";

export default async function Page() {
  if (!(await getStaff(MANAGER))) return <Login />;
  const db = await getDb();
  const coupons = await db.collection<Coupon>("coupons").find({}, { projection: { _id: 0 } }).toArray();
  const offers = await db.collection<Offer>("offers").find({}, { projection: { _id: 0 } }).toArray();
  const { restaurantName, gstPercent, gstin } = await getSettings();
  return <Promos settings={{ restaurantName, gstPercent, gstin }} coupons={coupons} offers={offers} />;
}
