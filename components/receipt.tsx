"use client";
import { useState } from "react";
import { formatMoney } from "../lib/money";

export type Bill = {
  number: string; type: string; createdAt: string; paidAt?: string; totalPaise: number; paymentStatus: string;
  restaurantName?: string; gstin?: string; subtotalPaise?: number; discountPaise?: number; couponCode?: string; gstPercent?: number; taxPaise?: number; receivedPaise?: number; changePaise?: number;
  items: { name: string; quantity: number; totalPaise: number; options: { name: string }[] }[];
};

export function Receipt({ order, children }: { order: Bill; children?: React.ReactNode }) {
  const [width, setWidth] = useState("72mm");
  const row = (label: string, paise?: number) => paise === undefined ? null : <p className="flex justify-between gap-2"><span>{label}</span><span>{formatMoney(paise)}</span></p>;
  return (
    <div className="mt-4">
      <div id="receipt" style={{ width }} className="mx-auto max-w-full bg-white p-2 font-mono text-xs text-black">
        <p className="text-center text-base font-bold">{order.restaurantName ?? "Ember & Gold"}</p>
        {order.gstin && <p className="text-center">GSTIN {order.gstin}</p>}
        <p className="text-center text-3xl font-bold">{order.number}</p>
        <p className="text-center">{order.type} · {new Date(order.paidAt ?? order.createdAt).toLocaleString("en-IN")}</p>
        <hr className="my-1 border-black" />
        {order.items.map((i, n) => (
          <div key={n}>{row(`${i.quantity} × ${i.name}`, i.totalPaise)}{i.options.length > 0 && <p className="pl-3">{i.options.map((o) => o.name).join(", ")}</p>}</div>
        ))}
        <hr className="my-1 border-black" />
        {row("Subtotal", order.subtotalPaise)}
        {order.discountPaise ? row(`Discount ${order.couponCode ?? ""}`, -order.discountPaise) : null}
        {row("Total", order.totalPaise)}
        {order.gstPercent ? row(`Includes GST ${order.gstPercent}%`, order.taxPaise) : null}
        {row("Cash received", order.receivedPaise)}
        {row("Change", order.changePaise)}
        <p>Payment: {order.paymentStatus}</p>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-3 print:hidden">
        <select value={width} onChange={(e) => setWidth(e.target.value)} aria-label="Paper width" className="rounded-lg border border-line bg-card px-3"><option value="72mm">80mm paper</option><option value="48mm">58mm paper</option></select>
        <button type="button" onClick={() => window.print()} className="rounded-full bg-gold px-5 py-2 font-semibold text-bg">Print bill</button>
        {children}
      </div>
    </div>
  );
}
