import { describe, expect, it } from "vitest";
import { quoteCart } from "./quote";
import { searchMenu } from "./search";

const line = (optionIds: string[], quantity = 1) => ({ key: "k", itemId: "chicken-burger", optionIds, quantity });

describe("cart quote", () => {
  it("prices a customised burger", () => {
    expect(quoteCart(searchMenu(""), [line(["burger-large", "cheese", "garlic"], 2)]).subtotalPaise).toBe(136000);
  });
  it("requires a size and rejects unknown options", () => {
    for (const ids of [[], ["burger-large", "free-money"], ["burger-large", "burger-regular"]]) {
      expect(quoteCart(searchMenu(""), [line(ids)]).lines[0].error).toBeTruthy();
    }
  });
});
