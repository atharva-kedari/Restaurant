import { afterAll, describe, expect, it } from "vitest";
import { getClient, getDb } from "./db";
import { createOrder, expireUnpaid } from "./orders";
import { searchMenu } from "./search";

// Runs only with `pnpm test:db`, in a separate database so real orders are untouched.
describe.skipIf(!process.env.MONGODB_URI)("orders in MongoDB", () => {
  process.env.MONGODB_DB = "ember_gold_test";
  const names = ["orders", "activeOrderNumbers", "users"];
  const input = { type: "Takeaway" as const, expectedPaise: 9000, lines: [{ key: "k", itemId: "lime-soda", optionIds: [], quantity: 1 }] };
  const order = (user: number, key: string) => createOrder({ userId: `u${user}`, phone: "+919876543210" }, { ...input, idempotencyKey: key }, searchMenu(""));

  afterAll(async () => {
    const db = await getDb();
    for (const name of names) await db.collection(name).drop();
    await (await getClient()).close();
  });

  it("gives simultaneous orders different numbers, then releases them", async () => {
    const db = await getDb();
    for (const name of names) await db.collection(name).deleteMany({});
    await db.collection("orders").createIndex({ userId: 1, idempotencyKey: 1 }, { unique: true });
    const placed = await Promise.all(Array.from({ length: 8 }, (_, i) => order(i, `key-${i}`)));
    expect(new Set(placed.map((o) => o.number)).size).toBe(8);
    expect((await order(0, "key-0")).number).toBe(placed[0].number);
    expect(await db.collection("orders").countDocuments()).toBe(8);
    await expireUnpaid(new Date(Date.now() + 2 * 3_600_000));
    expect(await db.collection("activeOrderNumbers").countDocuments()).toBe(0);
  }, 60_000);
});
