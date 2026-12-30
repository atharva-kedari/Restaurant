import type { ObjectId } from "mongodb";
import { deleteImage, isImage, MAX_BYTES, uploadImage } from "./cloudinary";
import { invalidateMenu } from "./cache";
import { getDb } from "./db";
import { OrderError } from "./orders";

/** Uploads or, with no file, removes a food photo. The old photo is deleted only after the new one is saved. */
export async function setItemImage(slug: string, file: File | null, staffId: ObjectId) {
  const db = await getDb();
  const items = db.collection<{ slug: string; imageUrl?: string; imagePublicId?: string }>("menuItems");
  const item = await items.findOne({ slug });
  if (!item) throw new OrderError("That food no longer exists", 404);
  if (file) {
    if (file.size > MAX_BYTES || !isImage(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) throw new OrderError("Use a JPEG, PNG or WebP under 2 MB", 400);
    const saved = await uploadImage(`ember-gold/menu/${slug}-${Date.now()}`, file);
    await items.updateOne({ slug }, { $set: { imageUrl: saved.secure_url, imagePublicId: saved.public_id } });
  } else await items.updateOne({ slug }, { $unset: { imageUrl: "", imagePublicId: "" } });
  if (item.imagePublicId) await deleteImage(item.imagePublicId).catch(() => console.error("Old photo was not deleted"));
  await invalidateMenu();
  await db.collection("auditLogs").insertOne({ staffId, action: file ? "photo.save" : "photo.remove", target: slug, at: new Date() });
}
