import type { MenuItem } from "./sample-menu";

/** Waits for a pause in typing, then fetches. The returned function cancels both the wait and the request. */
export function debouncedSearch(url: string, onDone: (items: MenuItem[]) => void, onError: () => void, delay = 300): () => void {
  const controller = new AbortController();
  const timer = setTimeout(async () => {
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error("Search failed");
      const body: { items: MenuItem[] } = await res.json();
      if (!controller.signal.aborted) onDone(body.items);
    } catch {
      if (!controller.signal.aborted) onError();
    }
  }, delay);
  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}
