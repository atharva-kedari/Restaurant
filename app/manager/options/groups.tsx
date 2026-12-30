"use client";
import Link from "next/link";
import { useState } from "react";
import { send } from "../../cashier/send";

type Option = { id?: string; name: string; price: string; available: boolean };
type Group = { id: string; name: string; min: number; max: number; itemIds: string[]; options: { id: string; name: string; pricePaise: number; available: boolean }[] };
type Item = { id: string; name: string };
const field = "rounded-lg border border-line bg-surface px-3 py-2";
const blank: Option = { name: "", price: "0", available: true };

function GroupForm({ group, items }: { group?: Group; items: Item[] }) {
  const [options, setOptions] = useState<Option[]>(group?.options.map((o) => ({ ...o, price: String(o.pricePaise / 100) })) ?? [blank]);
  const [message, setMessage] = useState("");
  const change = (index: number, part: Partial<Option>) => setOptions(options.map((o, i) => (i === index ? { ...o, ...part } : o)));

  async function save(form: HTMLFormElement, remove: boolean) {
    const data = new FormData(form);
    try {
      await send("/api/admin/customizations", {
        id: group?.id, remove, name: data.get("name"), min: Number(data.get("min")), max: Number(data.get("max")),
        itemIds: data.getAll("item"),
        options: options.map(({ id, name, price, available }) => ({ id, name, available, pricePaise: Math.round(Number(price) * 100) })),
      });
      location.reload();
    } catch (e) { setMessage((e as Error).message); }
  }

  return (
    <form className="mt-3 space-y-3" onSubmit={(e) => { e.preventDefault(); void save(e.currentTarget, false); }}>
      <div className="flex flex-wrap gap-3">
        <input name="name" required minLength={2} maxLength={40} defaultValue={group?.name} aria-label="Group name" placeholder="Group name" className={field} />
        <label>At least <input name="min" type="number" min="0" max="10" defaultValue={group?.min ?? 0} className={`${field} w-20`} /></label>
        <label>At most <input name="max" type="number" min="1" max="10" defaultValue={group?.max ?? 1} className={`${field} w-20`} /></label>
      </div>
      {options.map((o, i) => (
        <div key={o.id ?? i} className="flex flex-wrap items-center gap-3">
          <input required value={o.name} onChange={(e) => change(i, { name: e.target.value })} aria-label="Option name" placeholder="Option" className={field} />
          <label>+₹ <input type="number" min="0" step="0.01" required value={o.price} onChange={(e) => change(i, { price: e.target.value })} className={`${field} w-28`} /></label>
          <label className="flex gap-2"><input type="checkbox" checked={o.available} onChange={(e) => change(i, { available: e.target.checked })} />Available</label>
          <button type="button" onClick={() => setOptions(options.filter((_, n) => n !== i))} className="underline">Remove</button>
        </div>
      ))}
      <button type="button" onClick={() => setOptions([...options, blank])} className="underline">Add option</button>
      <fieldset className="flex flex-wrap gap-4">
        <legend className="text-gold">Used on</legend>
        {items.map((item) => <label key={item.id} className="flex gap-2"><input type="checkbox" name="item" value={item.id} defaultChecked={group?.itemIds.includes(item.id)} />{item.name}</label>)}
      </fieldset>
      <div className="flex gap-3">
        <button className="rounded-full bg-gold px-5 py-2 font-semibold text-bg">Save group</button>
        {group && <button type="button" onClick={(e) => save(e.currentTarget.form!, true)} className="rounded-full border border-line px-4 py-2">Delete group</button>}
        <span role="alert" className="text-gold-light">{message}</span>
      </div>
    </form>
  );
}

export function Groups({ groups, items }: { groups: Group[]; items: Item[] }) {
  const box = "mt-3 rounded-2xl border border-line bg-card p-4";
  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <Link href="/manager" className="text-gold underline">Back to menu</Link>
      <h1 className="font-display text-3xl font-bold">Options</h1>
      <details className={box}><summary className="font-semibold text-gold">New group</summary><GroupForm items={items} /></details>
      {groups.map((g) => <details key={g.id} className={box}><summary>{g.name} · {g.options.map((o) => o.name).join(", ")}</summary><GroupForm group={g} items={items} /></details>)}
    </main>
  );
}
