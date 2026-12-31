"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatMoney } from "../../lib/money";
import { send } from "../cashier/send";
import { Photo } from "./photo";

type Category = { id: string; name: string; sortOrder: number; active: boolean };
type Item = { imageUrl?: string; id: string; name: string; description: string; categoryId: string; pricePaise: number; available: boolean; featured: boolean; archived: boolean };

const field = "rounded-lg border border-line bg-surface px-3 py-2";
const gold = "rounded-full bg-gold px-5 py-2 font-semibold text-bg disabled:opacity-50";

function SaveForm({ save, children }: { save: (data: FormData) => Promise<unknown>; children: React.ReactNode }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="mt-3 flex flex-wrap items-center gap-3" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      setBusy(true);
      try {
        await save(new FormData(form));
        setMessage("Saved");
        router.refresh();
      } catch (problem) { setMessage((problem as Error).message); }
      setBusy(false);
    }}>
      {children}
      <button disabled={busy} className={gold}>Save</button>
      <span role="status" className="text-gold-light">{message}</span>
    </form>
  );
}

const check = (name: string, label: string, on: boolean) => <label className="flex gap-2"><input type="checkbox" name={name} defaultChecked={on} />{label}</label>;

function ItemForm({ item, categories }: { item?: Item; categories: Category[] }) {
  return (
    <SaveForm save={(data) => send(item ? `/api/admin/menu/${item.id}` : "/api/admin/menu", {
      name: data.get("name"), description: data.get("description"), categoryId: data.get("categoryId"),
      pricePaise: Math.round(Number(data.get("price")) * 100),
      available: data.has("available"), featured: data.has("featured"), archived: data.has("archived"),
    }, item ? "PATCH" : "POST")}>
      <input name="name" required minLength={2} maxLength={60} defaultValue={item?.name} aria-label="Food name" placeholder="Food name" className={field} />
      <input name="description" maxLength={200} defaultValue={item?.description} aria-label="Description" placeholder="Description" className={`${field} min-w-64 flex-1`} />
      <input name="price" type="number" required min="0" step="0.01" defaultValue={item && item.pricePaise / 100} aria-label="Price in rupees" placeholder="Price ₹" className={`${field} w-32`} />
      <select name="categoryId" required defaultValue={item?.categoryId} aria-label="Category" className={field}>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      {check("available", "In stock", item?.available ?? true)}
      {check("featured", "Popular", item?.featured ?? false)}
      {item && check("archived", "Archived", item.archived)}
    </SaveForm>
  );
}

function CategoryForm({ category, next }: { category?: Category; next: number }) {
  return (
    <SaveForm save={(data) => send("/api/admin/categories", { id: category?.id, name: data.get("name"), sortOrder: Number(data.get("sortOrder")), active: data.has("active") })}>
      <input name="name" required minLength={2} maxLength={40} defaultValue={category?.name} aria-label="Category name" placeholder="New category" className={field} />
      <input name="sortOrder" type="number" min="0" max="999" defaultValue={category?.sortOrder ?? next} aria-label="Position" className={`${field} w-24`} />
      {check("active", "Visible", category?.active ?? true)}
    </SaveForm>
  );
}

export function Editor({ categories, items }: { categories: Category[]; items: Item[] }) {
  const [search, setSearch] = useState("");
  const router = useRouter();
  const box = "mt-3 rounded-2xl border border-line bg-card p-4";
  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <div className="flex justify-between">
        <h1 className="font-display text-3xl font-bold">Manage menu</h1>
        <button type="button" className="text-muted underline" onClick={async () => { await send("/api/staff/logout", {}); router.refresh(); }}>Sign out</button>
      </div>
      <nav className="mt-2 flex gap-4 text-gold underline"><Link href="/manager/reports">Reports</Link><Link href="/manager/orders">Orders</Link><Link href="/manager/promos">Offers and tax</Link><Link href="/manager/options">Options</Link><Link href="/manager/staff">Staff</Link></nav>
      <details className={box}><summary className="font-semibold text-gold">Add food</summary><ItemForm categories={categories} /></details>
      <details className={box}>
        <summary className="font-semibold text-gold">Categories ({categories.length})</summary>
        {categories.map((c) => <CategoryForm key={c.id} category={c} next={0} />)}
        <CategoryForm key={categories.length} next={categories.length} />
      </details>
      <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search food" placeholder="Search food" className={`${field} mt-6 w-full`} />
      {items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase())).map((i) => (
        <details key={i.id} className={box}>
          <summary>{i.name} · {formatMoney(i.pricePaise)}{i.archived ? " · Archived" : !i.available && " · Sold out"}</summary>
          <ItemForm item={i} categories={categories} />
          <Photo id={i.id} url={i.imageUrl} />
        </details>
      ))}
    </main>
  );
}
