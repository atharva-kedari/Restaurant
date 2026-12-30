import { afterAll, describe, expect, it } from "vitest";
import { ObjectId } from "mongodb";
import { confirmCash } from "./counter";
import { advance, complete, kitchenQueue } from "./kitchen";
import { saveCategory, saveItem } from "./admin";
import { cancelOrder } from "./admin-orders";
import { claimOrder } from "./claim";
import { getMenu } from "./menu-repository";
import { getClient, getDb } from "./db";
import { createOrder, expireUnpaid, listOrders } from "./orders";
import { searchMenu } from "./search";

// Runs only with `pnpm test:db`, in a separate database so real orders are untouched.
describe.skipIf(!process.env.MONGODB_URI)("orders in MongoDB", () => {
  process.env.MONGODB_DB = "ember_gold_test";
  const names = ["orders", "activeOrderNumbers", "users", "payments", "categories", "menuItems", "auditLogs"];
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
    const pay = () => confirmCash(placed[1]._id.toString(), 9000, 10000, new ObjectId());
    const results = await Promise.allSettled([pay(), pay()]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await db.collection("payments").countDocuments()).toBe(1);
    await expireUnpaid(new Date(Date.now() + 2 * 3_600_000));
    expect(await db.collection("activeOrderNumbers").countDocuments()).toBe(1); // the paid order keeps its number
    const id = placed[1]._id.toString();
    await expect(complete(id)).rejects.toThrow();
    const [ticket] = await kitchenQueue();
    expect(ticket).not.toHaveProperty("userId");
    await advance(id, "Preparing");
    await advance(id, "Ready");
    await complete(id);
    expect(await db.collection("activeOrderNumbers").countDocuments()).toBe(0);
  }, 60_000);

  it("shows a new food on the menu and hides it once archived", async () => {
    const staff = new ObjectId();
    await saveCategory({ name: "Test meals", sortOrder: 1, active: true }, staff);
    const food = { name: "Test dosa", description: "", categoryId: "test-meals", pricePaise: 12000, available: true, featured: false, archived: false };
    await saveItem(food, staff);
    expect((await getMenu()).map((i) => i.id)).toEqual(["test-dosa"]);
    await saveItem({ ...food, archived: true }, staff, "test-dosa");
    expect(await getMenu()).toEqual([]);
  }, 30_000);

  it("links a counter order only to the right account, and never one from before registration", async () => {
    const counterMobile = "+919812345678";
    const placed = await createOrder({ userId: "counter:s1", counterMobile }, { ...input, idempotencyKey: "counter-1" }, searchMenu(""));
    const account = { userId: "new-customer", phone: counterMobile, registeredAt: new Date(placed.createdAt.getTime() - 1000) };
    await expect(claimOrder({ ...account, registeredAt: new Date(placed.createdAt.getTime() + 1000) }, placed.number)).rejects.toThrow();
    await expect(claimOrder({ ...account, phone: "+919800000000" }, placed.number)).rejects.toThrow();
    const at = (ms: number) => new Date(placed.createdAt.getTime() + ms);
    const day = 24 * 3_600_000;
    await expect(claimOrder(account, placed.number, at(day + 1))).rejects.toThrow("This order has expired and cannot be added.");
    await claimOrder(account, placed.number, at(day)); // exactly 24 hours is still allowed
    await expect(claimOrder(account, placed.number)).rejects.toThrow();
    const [mine] = await listOrders(account.userId);
    expect(mine.number).toBe(placed.number);
    expect(mine).not.toHaveProperty("counterMobile");
  }, 30_000);

  it("cancels once and frees the number", async () => {
    const placed = await createOrder({ userId: "counter:s2" }, { ...input, idempotencyKey: "cancel-1" }, searchMenu(""));
    await cancelOrder(placed._id.toString(), "Customer left", new ObjectId());
    await expect(cancelOrder(placed._id.toString(), "Again", new ObjectId())).rejects.toThrow();
    expect(await (await getDb()).collection("activeOrderNumbers").countDocuments({ orderId: placed._id })).toBe(0);
  }, 30_000);
});
