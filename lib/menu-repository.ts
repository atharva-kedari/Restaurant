import type { ObjectId } from "mongodb";
import type { Group } from "./customization";
import { getDb } from "./db";
import { categories as sampleCategories, type MenuItem } from "./sample-menu";
import { RESULT_LIMIT, searchMenu } from "./search";

export type Category = { id: string; name: string };
type CategoryDoc = { _id: ObjectId; slug: string; name: string; sortOrder: number; active: boolean };
type ItemDoc = Omit<MenuItem, "id" | "categoryId" | "groups"> & { slug: string; categoryId: ObjectId; archived: boolean; groupIds?: ObjectId[] };
type GroupDoc = Omit<Group, "id"> & { _id: ObjectId; slug: string };

export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Sample data is only for local work without a database, never on a deployment. */
function shouldUseSample() {
  if (process.env.MONGODB_URI) return false;
  if (process.env.VERCEL) throw new Error("MONGODB_URI is not set");
  return true;
}

async function categoryDocs() {
  const db = await getDb();
  return db.collection<CategoryDoc>("categories").find({ active: true }).sort({ sortOrder: 1 }).toArray();
}

export async function getCategories(): Promise<Category[]> {
  if (shouldUseSample()) return sampleCategories.map(({ id, name }) => ({ id, name }));
  return (await categoryDocs()).map((c) => ({ id: c.slug, name: c.name }));
}

export async function getMenu({ q = "", category = "", limit = RESULT_LIMIT } = {}): Promise<MenuItem[]> {
  if (shouldUseSample()) return searchMenu(q, category).slice(0, limit);
  const cats = (await categoryDocs()).filter((c) => !category || c.slug === category);
  const slugs = new Map(cats.map((c) => [c._id.toString(), c.slug]));
  const db = await getDb();
  const docs = await db.collection<ItemDoc>("menuItems")
    .find({ archived: false, categoryId: { $in: cats.map((c) => c._id) }, ...(q.trim() && { name: { $regex: escapeRegex(q.trim()), $options: "i" } }) })
    .sort({ name: 1 }).limit(limit).toArray();
  const groups = await db.collection<GroupDoc>("customizationGroups").find({ _id: { $in: docs.flatMap((d) => d.groupIds ?? []) } }).toArray();
  return docs.map((d) => ({
    id: d.slug, categoryId: slugs.get(d.categoryId.toString())!, name: d.name, description: d.description,
    pricePaise: d.pricePaise, available: d.available, featured: d.featured, imageUrl: d.imageUrl,
    groups: (d.groupIds ?? []).flatMap((id) => groups.filter((g) => g._id.equals(id)))
      .map((g) => ({ id: g.slug, name: g.name, min: g.min, max: g.max, options: g.options })),
  }));
}
