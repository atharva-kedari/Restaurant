import Image from "next/image";
import type { MenuItem } from "../lib/sample-menu";
import { formatMoney } from "../lib/money";

export function FoodCard({ item }: { item: MenuItem }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card">
      <div className="relative grid aspect-[4/3] place-items-center bg-linear-to-br from-surface to-line">
        {item.imageUrl ? (
          <Image src={item.imageUrl} alt={item.name} fill sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        ) : (
          <span aria-hidden className="font-display text-6xl font-extrabold text-gold/60">{item.name[0]}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg font-bold">{item.name}</h3>
        <p className="mt-1 flex-1 text-muted">{item.description}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="font-semibold text-gold-light">{formatMoney(item.pricePaise)}</p>
          {item.available ? (
            <button type="button" disabled className="rounded-full border border-line px-4 py-1.5 text-muted">Add soon</button>
          ) : (
            <p className="rounded-full bg-line px-3 py-1 text-sm">Sold out</p>
          )}
        </div>
      </div>
    </article>
  );
}
