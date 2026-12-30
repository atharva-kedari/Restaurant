import { MongoServerError, ObjectId } from "mongodb";
import { z } from "zod";
import { invalidateMenu } from "./cache";
import { getDb } from "./db";
import { OrderError } from "./orders";

export const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const itemInput = z.object({
  name: z.string().trim().min(2).max(60).regex(/[a-z0-9]/i), description: z.string().trim().max(200),
  categoryId: z.string().max(60), pricePaise: z.int().min(0).max(10_000_000),
  available: z.boolean(), featured: z.boolean(), archived: z.boolean(),
});
export const categoryInput = z.object({
  id: z.string().max(60).optional(), name: z.string().trim().min(2).max(40).regex(/[a-z0-9]/i),
  sortOrder: z.int().min(0).max(999), active: z.boolean(),
});

async function audit(staffId: ObjectId, action: string, target: string) {
  await (await getDb()).collection("auditLogs").insertOne({ staffId, action, target, at: new Date() });
}

const duplicate = (error: unknown): never => {
  if (error instanceof MongoServerError && error.code === 11000) throw new OrderError("That name already exists");
  throw error;
};

/** Creates an item when id is missing. The slug never changes afterwards, because carts refer to it. */
export async function saveItem(input: z.infer<typeof itemInput>, staffId: ObjectId, id?: string) {
  const db = await getDb();
  const category = await db.collection("categories").findOne({ slug: input.categoryId });
  if (!category) throw new OrderError("Choose a category", 400);
  const data = { ...input, categoryId: category._id };
  const items = db.collection("menuItems");
  const slug = id ?? slugify(input.name);
  if (id) {
    const result = await items.updateOne({ slug }, { $set: data });
    if (!result.matchedCount) throw new OrderError("That food no longer exists", 404);
  } else {
    if (await items.findOne({ slug })) throw new OrderError("That name already exists");
    await items.insertOne({ ...data, slug }).catch(duplicate);
  }
  await invalidateMenu();
  await audit(staffId, id ? "menu.update" : "menu.create", slug);
}

export async function saveCategory({ id, ...data }: z.infer<typeof categoryInput>, staffId: ObjectId) {
  const categories = (await getDb()).collection("categories");
  const slug = id ?? slugify(data.name);
  if (id) await categories.updateOne({ slug }, { $set: data });
  else {
    if (await categories.findOne({ slug })) throw new OrderError("That name already exists");
    await categories.insertOne({ ...data, slug }).catch(duplicate);
  }
  await invalidateMenu();
  await audit(staffId, id ? "category.update" : "category.create", slug);
}

/** Everything, including archived food and hidden categories. */
export async function adminData() {
  const db = await getDb();
  const cats = await db.collection("categories").find().sort({ sortOrder: 1 }).toArray();
  const items = await db.collection("menuItems").find().sort({ name: 1 }).toArray();
  return {
    categories: cats.map((c) => ({ id: c.slug as string, name: c.name as string, sortOrder: c.sortOrder as number, active: c.active as boolean })),
    items: items.map((i) => ({
      id: i.slug as string, name: i.name as string, description: (i.description ?? "") as string,
      categoryId: (cats.find((c) => c._id.equals(i.categoryId))?.slug ?? "") as string, pricePaise: i.pricePaise as number,
      available: i.available as boolean, featured: Boolean(i.featured), archived: i.archived as boolean, imageUrl: i.imageUrl as string | undefined,
    })),
  };
}
