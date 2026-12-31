import { expect, it } from "vitest";
import { discountFor, includedTax } from "./discount";

const coupon = { code: "SAVE10", kind: "percent" as const, value: 10, minPaise: 10000, active: true };

it("applies valid coupons and rejects the rest", () => {
  expect(discountFor(coupon, 22000)).toBe(2200);
  expect(discountFor({ ...coupon, kind: "flat", value: 50000 }, 22000)).toBe(22000);
  for (const bad of [null, { ...coupon, active: false }, { ...coupon, expiresOn: "2000-01-01" }, { ...coupon, minPaise: 30000 }]) {
    expect(() => discountFor(bad, 22000)).toThrow();
  }
});
it("finds the GST inside an inclusive price", () => expect(includedTax(10500, 5)).toBe(500));
