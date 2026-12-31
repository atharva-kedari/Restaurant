import { discountFor, includedTax } from "./discount";
import { quoteCart, type QuoteRequestLine } from "./quote";
import type { MenuItem } from "./sample-menu";
import { findCoupon, getSettings } from "./settings";

/** The single place a final total is worked out: menu prices, then coupon, with GST already inside. */
export async function priceOrder(menu: MenuItem[], lines: QuoteRequestLine[], code?: string) {
  const quote = quoteCart(menu, lines);
  let discountPaise = 0;
  let couponError = "";
  if (code) {
    try { discountPaise = discountFor(await findCoupon(code), quote.subtotalPaise); } catch (e) { couponError = (e as Error).message; }
  }
  const { gstPercent, restaurantName, gstin } = await getSettings();
  const totalPaise = quote.subtotalPaise - discountPaise;
  return { ...quote, discountPaise, couponError, couponCode: discountPaise ? code : undefined, totalPaise, gstPercent, taxPaise: includedTax(totalPaise, gstPercent), restaurantName, gstin };
}

export type Priced = Awaited<ReturnType<typeof priceOrder>>;

export const bill = ({ subtotalPaise, discountPaise, couponCode, totalPaise, gstPercent, taxPaise, restaurantName, gstin }: Priced) =>
  ({ subtotalPaise, discountPaise, ...(couponCode && { couponCode }), totalPaise, gstPercent, taxPaise, restaurantName, gstin });
