import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "../app/api/menu/route";
import { debouncedSearch } from "./debounced-search";
import { escapeRegex } from "./menu-repository";
import { searchMenu } from "./search";

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("menu search", () => {
  it("treats regex symbols as plain text", () => {
    expect(new RegExp(escapeRegex("a+(b")).test("a+(b")).toBe(true);
  });
  it("ignores case and filters by category", () => {
    expect(searchMenu("BURGER", "combos").map((i) => i.id)).toEqual(["burger-combo"]);
  });
  it("rejects an overlong query", async () => {
    expect((await GET(new Request(`http://x/api/menu?q=${"a".repeat(51)}`))).status).toBe(400);
  });
  it("sends only the latest request after 300ms", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn(async () => Response.json({ items: [] }));
    vi.stubGlobal("fetch", fetchMock);
    const cancel = debouncedSearch("/a", () => {}, () => {});
    await vi.advanceTimersByTimeAsync(200);
    cancel();
    debouncedSearch("/b", () => {}, () => {});
    await vi.advanceTimersByTimeAsync(300);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/b", expect.anything());
  });
});
