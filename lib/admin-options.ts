import { ObjectId } from "mongodb";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { slugify } from "./admin";
import { invalidateMenu } from "./cache";
import { getDb } from "./db";
import { OrderError } from "./orders";

export const groupInput = z.object({
  id: z.string().max(60).optional(), name: z.string().trim().min(2).max(40),
  min: z.int().min(0).max(10), max: z.int().min(1).max(10),
  options: z.array(z.object({ id: z.string().max(60).optional(), name: z.string().trim().min(1).max(40), pricePaise: z.int().min(0).max(1_000_000), available: z.boolean() })).min(1).max(20),
  itemIds: z.array(z.string().max(60)).max(500), remove: z.boolean(),
}).refine((g) => g.min <= g.max && g.min <= g.options.length);

const unique = (name: string) => `${slugify(name) || "option"}-${randomBytes(3).toString("hex")}`;

export async function saveGroup({ id, itemIds, remove, ...group }: z.infer<typeof groupInput>, staffId: ObjectId) {
  const db = await getDb();
  const groups = db.collection("customizationGroups");
  const items = db.collection<{ slug: string; groupIds?: ObjectId[] }>("menuItems");
  const slug = id ?? unique(group.name);
  const existing = await groups.findOne({ slug });
  if (id && !existing) throw new OrderError("That group no longer exists", 404);
  const _id = existing?._id ?? new ObjectId();
  await items.updateMany({ groupIds: _id }, { $pull: { groupIds: _id } });
  if (remove) await groups.deleteOne({ _id });
  else {
    const options = group.options.map((o) => ({ ...o, id: o.id ?? unique(o.name) }));
    await groups.updateOne({ slug }, { $set: { ...group, options }, $setOnInsert: { _id } }, { upsert: true });
    await items.updateMany({ slug: { $in: itemIds } }, { $addToSet: { groupIds: _id } });
  }
  await invalidateMenu();
  await db.collection("auditLogs").insertOne({ staffId, action: remove ? "options.remove" : "options.save", target: slug, at: new Date() });
}

export async function optionData() {
  const db = await getDb();
  const groups = await db.collection("customizationGroups").find().sort({ name: 1 }).toArray();
  const items = await db.collection("menuItems").find({ archived: false }).sort({ name: 1 }).toArray();
  return {
    groups: groups.map((g) => ({
      id: g.slug as string, name: g.name as string, min: g.min as number, max: g.max as number,
      options: g.options as { id: string; name: string; pricePaise: number; available: boolean }[],
      itemIds: items.filter((i) => (i.groupIds as ObjectId[] | undefined)?.some((x) => x.equals(g._id))).map((i) => i.slug as string),
    })),
    items: items.map((i) => ({ id: i.slug as string, name: i.name as string })),
  };
}
