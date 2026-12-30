import { redis } from "./redis";

export const ttl = (name: "MENU" | "CATEGORIES" | "SEARCH", fallback: number) => Number(process.env[`CACHE_TTL_${name}`]) || fallback;

/** For public data only. The version in the key lets one command drop every cached menu at once. */
export async function cached<T>(key: string, seconds: number, load: () => Promise<T>): Promise<T> {
  const version = (await redis<string | null>("GET", "menu:version")) ?? "0";
  const full = `menu:${version}:${key}`;
  const hit = await redis<string | null>("GET", full);
  if (hit) return JSON.parse(hit) as T;
  const value = await load();
  await redis("SET", full, JSON.stringify(value), "EX", seconds);
  return value;
}

export const invalidateMenu = () => redis("INCR", "menu:version");
