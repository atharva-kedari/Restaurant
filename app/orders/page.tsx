"use client";
import { useEffect, useState } from "react";
import { formatMoney } from "../../lib/money";

type Row = { _id: string; number: string; type: string; status: string; paymentStatus: string; totalPaise: number; note?: string; items: { name: string; quantity: number; options: { name: string }[] }[] };

export default function OrdersPage() {
  const [orders, setOrders] = useState<Row[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/orders");
        const data: { orders?: Row[]; error?: string } = await res.json();
        setOrders(data.orders);
        setError(data.error ?? "");
      } catch {
        setError("No connection. Retrying…");
      }
    }
    void load();
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="font-display text-4xl font-bold">My orders</h1>
      {error && <p role="alert" className="mt-4">{error}</p>}
      {!error && !orders && <p className="mt-4 text-muted">Loading…</p>}
      {orders?.length === 0 && <p className="mt-4 text-muted">No orders yet. Add food from the menu.</p>}
      {orders?.map((o) => (
        <article key={o._id} className="mt-5 rounded-2xl border border-line bg-card p-5">
          <h2 className="font-display text-3xl font-bold text-gold-light">{o.status === "Expired" ? "Expired order" : o.number}</h2>
          <p>{o.type} · {o.status} · Payment {o.paymentStatus.toLowerCase()}</p>
          <ul className="mt-2 text-muted">
            {o.items.map((i, n) => <li key={n}>{i.quantity} × {i.name}{i.options.length > 0 && ` (${i.options.map((x) => x.name).join(", ")})`}</li>)}
          </ul>
          {o.note && <p className="text-muted">Note: {o.note}</p>}
          <p className="mt-2 font-semibold">{formatMoney(o.totalPaise)}</p>
        </article>
      ))}
    </main>
  );
}
