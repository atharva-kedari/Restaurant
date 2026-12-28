"use client";
import { useEffect, useRef, useState } from "react";
import { priceItem } from "../lib/customization";
import { formatMoney } from "../lib/money";
import type { MenuItem } from "../lib/sample-menu";

type Props = { item: MenuItem; initial?: string[]; action: string; onSave: (ids: string[]) => void; onClose: () => void };

export function CustomizeDialog({ item, initial, action, onSave, onClose }: Props) {
  const groups = item.groups ?? [];
  const [ids, setIds] = useState(() => initial ?? groups.flatMap((g) => g.options.filter((o) => o.available).slice(0, g.min).map((o) => o.id)));
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);

  let price: number | null = null;
  let problem = "";
  try { price = priceItem(item.pricePaise, groups, ids).unitPaise; } catch (e) { problem = (e as Error).message; }

  return (
    <dialog ref={ref} onClose={onClose} aria-label={item.name} className="m-auto w-[min(24rem,92vw)] rounded-2xl border border-gold bg-card p-6 text-ink backdrop:bg-bg/70">
      <h2 className="font-display text-2xl font-bold">{item.name}</h2>
      {groups.map((g) => (
        <fieldset key={g.id} className="mt-4">
          <legend className="font-semibold text-gold">{g.name}{g.max > 1 && ` (up to ${g.max})`}</legend>
          {g.options.map((o) => (
            <label key={o.id} className="flex items-center gap-3 py-1">
              <input type={g.max === 1 && g.min === 1 ? "radio" : "checkbox"} name={g.id} checked={ids.includes(o.id)} disabled={!o.available}
                onChange={(e) => {
                  const others = g.max === 1 ? ids.filter((id) => !g.options.some((x) => x.id === id)) : ids.filter((id) => id !== o.id);
                  setIds(e.target.checked ? [...others, o.id] : others);
                }} />
              <span className="flex-1">{o.name}</span>
              <span className="text-muted">{o.pricePaise ? `+${formatMoney(o.pricePaise)}` : "Free"}</span>
            </label>
          ))}
        </fieldset>
      ))}
      {problem && <p role="alert" className="mt-3 text-gold-light">{problem}</p>}
      <div className="mt-5 flex justify-between gap-3">
        <button type="button" onClick={onClose} className="rounded-full border border-line px-4 py-2">Cancel</button>
        <button type="button" disabled={price === null} onClick={() => { onSave(ids); onClose(); }} className="rounded-full bg-gold px-5 py-2 font-semibold text-bg disabled:opacity-50">
          {action}{price !== null && ` · ${formatMoney(price)}`}
        </button>
      </div>
    </dialog>
  );
}
