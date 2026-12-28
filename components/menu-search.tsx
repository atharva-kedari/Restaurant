"use client";

import { useEffect, useState, type ReactNode } from "react";
import { debouncedSearch } from "../lib/debounced-search";
import type { Category } from "../lib/menu-repository";
import type { MenuItem } from "../lib/sample-menu";
import { FoodCard } from "./food-card";

type Result = { url: string; items: MenuItem[] | null };

export function MenuSearch({ categories, children }: { categories: Category[]; children: ReactNode }) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [result, setResult] = useState<Result>({ url: "", items: null });
  const [attempt, setAttempt] = useState(0);
  const active = q.trim() !== "" || category !== "";
  const url = `/api/menu?${new URLSearchParams({ q: q.trim(), category })}`;

  useEffect(() => {
    if (!active) return;
    return debouncedSearch(url, (items) => setResult({ url, items }), () => setResult({ url, items: null }));
  }, [active, url, attempt]);

  const current = result.url === url;
  const field = "rounded-full border border-line bg-card px-4 py-2";

  return (
    <div id="menu" className="scroll-mt-4 pt-8">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input type="search" value={q} maxLength={50} onChange={(e) => setQ(e.target.value)} placeholder="Search food" aria-label="Search food" className={`${field} flex-1`} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" className={field}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {!active ? children : (
        <div aria-live="polite" className="pt-6">
          {!current ? <p className="text-muted">Searching…</p>
            : result.items === null ? (
              <p>Search didn’t load. <button type="button" className="text-gold underline" onClick={() => { setResult({ url: "", items: null }); setAttempt((n) => n + 1); }}>Try again</button></p>
            ) : result.items.length === 0 ? <p className="text-muted">No food matches. Try another name or category.</p>
            : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{result.items.map((i) => <FoodCard key={i.id} item={i} />)}</div>}
        </div>
      )}
    </div>
  );
}
