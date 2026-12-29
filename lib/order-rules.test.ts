import { describe, expect, it } from "vitest";
import { pickNumber } from "./order-rules";

describe("order numbers", () => {
  const all = Array.from({ length: 9000 }, (_, i) => String(i + 1000));
  it("skips reserved numbers", () => expect(pickNumber(new Set(["1000"]), () => 0)).toBe("1001"));
  it("finds the last free number", () => expect(pickNumber(new Set(all.slice(0, -1)))).toBe("9999"));
  it("returns null when all are reserved", () => expect(pickNumber(new Set(all))).toBeNull());
});
