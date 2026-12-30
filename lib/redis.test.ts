import { afterEach, describe, expect, it, vi } from "vitest";
import { cached, invalidateMenu } from "./cache";
import { limit } from "./rate-limit";

function fakeRedis() {
  const data = new Map<string, string>();
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "http://redis.test");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "t");
  vi.stubGlobal("fetch", async (_url: string, init: { body: string }) => {
    const [command, key, value] = JSON.parse(init.body);
    if (command === "SET") data.set(key, value);
    if (command === "INCR") data.set(key, String(Number(data.get(key) ?? 0) + 1));
    return Response.json({ result: command === "INCR" ? Number(data.get(key)) : (data.get(key) ?? null) });
  });
}
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("redis", () => {
  it("serves from cache until the menu is invalidated", async () => {
    fakeRedis();
    let price = 1;
    const read = () => cached("x", 60, async () => price);
    expect(await read()).toBe(1);
    price = 2;
    expect(await read()).toBe(1);
    await invalidateMenu();
    expect(await read()).toBe(2);
  });
  it("still reads and still limits when Redis is down", async () => {
    fakeRedis();
    vi.stubGlobal("fetch", async () => { throw new Error("down"); });
    expect(await cached("y", 60, async () => 5)).toBe(5);
    await limit("t", 2, 3600);
    await limit("t", 2, 3600);
    await expect(limit("t", 2, 3600)).rejects.toThrow("Too many");
  });
});
