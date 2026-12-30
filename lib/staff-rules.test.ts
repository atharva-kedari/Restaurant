import { expect, it } from "vitest";
import { canManage } from "./staff-rules";

it("stops managers from raising anyone's access", () => {
  expect(canManage("manager", undefined, "cashier")).toBe(true);
  expect(canManage("manager", "cashier", "manager")).toBe(false);
  expect(canManage("manager", "owner", "kitchen")).toBe(false);
  expect(canManage("cashier", undefined, "kitchen")).toBe(false);
  expect(canManage("owner", "manager", "owner")).toBe(true);
});
