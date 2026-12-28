// Creates collections and indexes, then adds sample data. Safe to run again: existing records are not overwritten.
import { MongoClient } from "mongodb";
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
  console.log(`Ready: ${await cats.countDocuments()} categories, ${await items.countDocuments()} menu items`);
} finally {
  await client.close();
}
