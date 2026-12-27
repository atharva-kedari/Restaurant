import { describe, expect, it } from "vitest";
import { categories, menu } from "./sample-menu";

describe("sample menu", () => {
  it("has unique item ids", () => expect(new Set(menu.map((i) => i.id)).size).toBe(menu.length));
  it("has at least one item in every category", () => {
    for (const c of categories) expect(menu.some((i) => i.categoryId === c.id)).toBe(true);
  });
});
