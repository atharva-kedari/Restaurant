import { createHash } from "node:crypto";
import { OrderError } from "./orders";

export const MAX_BYTES = 2 * 1024 * 1024;

/** Reads the first bytes, because a file name or declared type can lie. */
export function isImage(bytes: Uint8Array) {
  const text = Buffer.from(bytes.slice(0, 12)).toString("latin1");
  return text.startsWith("\xff\xd8\xff") || text.startsWith("\x89PNG") || (text.startsWith("RIFF") && text.endsWith("WEBP"));
}

export function sign(params: Record<string, string>, secret: string) {
  const text = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join("&");
  return createHash("sha1").update(text + secret).digest("hex");
}

async function call(action: "upload" | "destroy", params: Record<string, string>, file?: Blob) {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret) throw new OrderError("Photo storage is not set up", 503);
  const signed = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  const form = new FormData();
  for (const [name, value] of Object.entries(signed)) form.set(name, value);
  form.set("api_key", key);
  form.set("signature", sign(signed, secret));
  if (file) form.set("file", file);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/${action}`, { method: "POST", body: form, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new OrderError("Cloudinary refused the request. Check your keys.", 502);
  return (await res.json()) as { secure_url: string; public_id: string };
}

export const uploadImage = (publicId: string, file: Blob) => call("upload", { public_id: publicId }, file);
export const deleteImage = (publicId: string) => call("destroy", { public_id: publicId, invalidate: "true" });
