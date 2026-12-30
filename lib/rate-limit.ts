import { OrderError } from "./orders";
import { redis } from "./redis";

const local = new Map<string, { count: number; until: number }>();

/** Fixed window. If Redis is down it counts in this server's memory, so the limit never switches off. */
export async function limit(key: string, max: number, seconds: number) {
  const window = Math.floor(Date.now() / (seconds * 1000));
  const name = `rate:${key}:${window}`;
  let count = await redis<number>("INCR", name);
  if (count === 1) await redis("EXPIRE", name, seconds);
  if (count === undefined) {
    if (local.size > 5000) local.clear();
    const entry = local.get(name) ?? { count: 0, until: Date.now() + seconds * 1000 };
    local.set(name, entry);
    count = ++entry.count;
  }
  if (count > max) throw new OrderError("Too many requests. Please wait a moment.", 429);
}

/** Vercel sets this header itself. Other hosts need their proxy to overwrite it. */
export const clientIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
