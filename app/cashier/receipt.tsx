"use client";
import { useState } from "react";
import { formatMoney } from "../../lib/money";

export type Paid = { receivedPaise: number; changePaise: number; order: { number: string; type: string; paidAt: string; totalPaise: number; paymentStatus: string; items: { name: string; quantity: number; totalPaise: number; options: { name: string }[] }[] } };

export function Receipt({ paid: { order, receivedPaise, changePaise }, onNext }: { paid: Paid; onNext: () => void }) {
  const [width, setWidth] = useState("72mm");
  const row = (label: string, value: string) => <p className="flex justify-between gap-2"><span>{label}</span><span>{value}</span></p>;
  return (
    <main className="px-5 py-6">
      <div id="receipt" style={{ width }} className="mx-auto max-w-full bg-white p-2 font-mono text-xs text-black">
        <p className="text-center text-base font-bold">Ember &amp; Gold</p>
        <p className="text-center text-3xl font-bold">{order.number}</p>
        <p className="text-center">{order.type} · {new Date(order.paidAt).toLocaleString("en-IN")}</p>
        <hr className="my-1 border-black" />
        {order.items.map((i, n) => (
          <div key={n}>{row(`${i.quantity} × ${i.name}`, formatMoney(i.totalPaise))}{i.options.length > 0 && <p className="pl-3">{i.options.map((o) => o.name).join(", ")}</p>}</div>
        ))}
        <hr className="my-1 border-black" />
        {row("Total", formatMoney(order.totalPaise))}
        {row("Cash received", formatMoney(receivedPaise))}
        {row("Change", formatMoney(changePaise))}
        {row("Payment", order.paymentStatus)}
      </div>
      <div className="mt-4 flex justify-center gap-3 print:hidden">
        <select value={width} onChange={(e) => setWidth(e.target.value)} aria-label="Paper width" className="rounded-lg border border-line bg-card px-3"><option value="72mm">80mm paper</option><option value="48mm">58mm paper</option></select>
        <button type="button" onClick={() => window.print()} className="rounded-full bg-gold px-5 py-2 font-semibold text-bg">Print bill</button>
        <button type="button" onClick={onNext} className="rounded-full border border-line px-4 py-2">Next order</button>
      </div>
    </main>
  );
}
