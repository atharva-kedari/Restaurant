import { expect, it } from "vitest";
import { csvCell, summarize } from "./report";

it("totals sales by Indian date and hour", () => {
  const sale = { number: "1234", paidAt: new Date("2026-12-29T20:00:00Z"), source: "counter", type: "Takeaway", totalPaise: 9000, cashier: "a", items: [{ itemId: "x", name: "Soda", quantity: 1, totalPaise: 9000 }] };
  const report = summarize([sale, { ...sale, totalPaise: 11000 }], new Map([["x", "Drinks"]]));
  expect(report).toMatchObject({ paise: 20000, averagePaise: 10000, days: [{ name: "2026-12-30" }], hours: [{ name: "01:00" }], categories: [{ name: "Drinks", count: 2 }] });
});
it("makes CSV cells safe", () => expect(csvCell('=1+"a"')).toBe(`"'=1+""a"""`));
