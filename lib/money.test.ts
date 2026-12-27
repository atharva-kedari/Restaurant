import { describe, expect, it } from "vitest";
import { formatMoney } from "./money";

describe("formatMoney", () => {
  it("formats paise as rupees", () => expect(formatMoney(68000)).toBe("₹680.00"));
  it("rejects fractions of a paisa", () => expect(() => formatMoney(10.5)).toThrow(RangeError));
});
