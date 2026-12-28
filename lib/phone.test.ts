import { describe, expect, it } from "vitest";
import { verifiedPhone } from "./phone";

const user = (phoneNumber: string, status: string) => ({ primaryPhoneNumber: { phoneNumber, verification: { status } } });

describe("verified phone", () => {
  it("accepts a verified E.164 number", () => expect(verifiedPhone(user("+919876543210", "verified"))).toBe("+919876543210"));
  it("rejects missing, unverified and badly formed numbers", () => {
    for (const u of [null, { primaryPhoneNumber: null }, user("+919876543210", "unverified"), user("9876543210", "verified")]) {
      expect(verifiedPhone(u)).toBeNull();
    }
  });
});
