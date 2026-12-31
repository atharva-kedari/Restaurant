export type Coupon = { code: string; kind: "percent" | "flat"; value: number; minPaise: number; active: boolean; expiresOn?: string };

/** value is a percentage, or paise for a flat coupon. */
export function discountFor(coupon: Coupon | null, subtotalPaise: number, now = new Date()) {
  const today = new Date(now.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 10);
  if (!coupon?.active || (coupon.expiresOn && coupon.expiresOn < today)) throw new Error("That coupon isn’t valid");
  if (subtotalPaise < coupon.minPaise) throw new Error(`Add more food to use this coupon (minimum ₹${coupon.minPaise / 100})`);
  return Math.min(subtotalPaise, coupon.kind === "percent" ? Math.round((subtotalPaise * coupon.value) / 100) : coupon.value);
}

/** The tax already inside a price that includes GST. */
export const includedTax = (totalPaise: number, percent: number) => totalPaise - Math.round((totalPaise * 100) / (100 + percent));
