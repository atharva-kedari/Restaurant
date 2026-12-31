// Creates collections and indexes, then adds sample data. Safe to run again: existing records are not overwritten.
import { MongoClient } from "mongodb";
import { sampleAssignments, sampleGroups } from "../lib/customization.ts";
import { categories, menu } from "../lib/sample-menu.ts";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Add MONGODB_URI to .env.local first");
const client = new MongoClient(uri);

try {
  const db = client.db(process.env.MONGODB_DB || "ember_gold");
  if (!(await db.listCollections({ name: "menuItems" }).hasNext())) {
    await db.createCollection("menuItems", { validator: { $jsonSchema: {
      required: ["slug", "name", "categoryId", "pricePaise", "available", "archived"],
      properties: { categoryId: { bsonType: "objectId" }, pricePaise: { bsonType: ["int", "long"], minimum: 0 } },
    } } });
  }
  const cats = db.collection("categories");
  const items = db.collection("menuItems");
  await cats.createIndex({ slug: 1 }, { unique: true });
  await items.createIndex({ slug: 1 }, { unique: true });
  await items.createIndex({ categoryId: 1, archived: 1, name: 1 });

  for (const [sortOrder, { id, name }] of categories.entries()) {
    await cats.updateOne({ slug: id }, { $setOnInsert: { name, sortOrder, active: true } }, { upsert: true });
  }
  for (const { id, categoryId, ...item } of menu) {
    const category = await cats.findOne({ slug: categoryId });
    await items.updateOne({ slug: id }, { $setOnInsert: { ...item, categoryId: category!._id, archived: false } }, { upsert: true });
  }
  const groups = db.collection("customizationGroups");
  await groups.createIndex({ slug: 1 }, { unique: true });
  for (const { id, ...group } of sampleGroups) {
    await groups.updateOne({ slug: id }, { $setOnInsert: group }, { upsert: true });
  }
  for (const [slug, groupSlugs] of Object.entries(sampleAssignments)) {
    const found = await groups.find({ slug: { $in: groupSlugs } }).toArray();
    const groupIds = groupSlugs.map((s) => found.find((g) => g.slug === s)!._id);
    await items.updateOne({ slug, groupIds: { $exists: false } }, { $set: { groupIds } });
  }
  await db.collection("orders").createIndex({ userId: 1, idempotencyKey: 1 }, { unique: true });
  await db.collection("orders").createIndex({ userId: 1, createdAt: -1 });
  await db.collection("orders").createIndex({ status: 1, expiresAt: 1 });
  await db.collection("activeOrderNumbers").createIndex({ orderId: 1 }, { unique: true });
  await db.collection("users").createIndex({ authUserId: 1 }, { unique: true });
  await db.collection("users").createIndex({ verifiedPhone: 1 });
  await db.collection("staff").createIndex({ username: 1 }, { unique: true });
  await db.collection("staffSessions").createIndex({ tokenHash: 1 }, { unique: true });
  await db.collection("staffSessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await db.collection("loginAttempts").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await db.collection("payments").createIndex({ orderId: 1 }, { unique: true });
  await db.collection("orders").createIndex({ counterMobile: 1, number: 1 }, { sparse: true });
  await db.collection("orders").createIndex({ linkedUserId: 1, createdAt: -1 }, { sparse: true });
  await db.collection("orders").createIndex({ paymentStatus: 1, paidAt: 1 });
  await db.collection("orders").createIndex({ createdAt: -1 });
  await db.collection("coupons").createIndex({ code: 1 }, { unique: true });
  console.log(`Ready: ${await cats.countDocuments()} categories, ${await items.countDocuments()} menu items, ${await groups.countDocuments()} option groups`);
} finally {
  await client.close();
}
