import { expect, it } from "vitest";
import { changeFor, toE164 } from "./cash";

it("calculates change and rejects short payment", () => {
  expect(changeFor(125000, 150000)).toBe(25000);
  expect(() => changeFor(125000, 124999)).toThrow();
});
it("normalises mobile numbers", () => {
  expect(toE164("98765 43210")).toBe("+919876543210");
  expect(toE164("12345")).toBeNull();
});
