"use client";
import { useEffect, useState } from "react";
import { Receipt, type Bill } from "../../components/receipt";
import { formatMoney } from "../../lib/money";
import { send } from "../cashier/send";

type Row = Bill & { _id: string; number: string; type: string; status: string; paymentStatus: string; totalPaise: number; note?: string; items: { name: string; quantity: number; options: { name: string }[] }[] };

export default function OrdersPage() {
  const [orders, setOrders] = useState<Row[]>();
  const [error, setError] = useState("");
  const [number, setNumber] = useState("");
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState("");
  const [version, setVersion] = useState(0);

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
  }, [version]);

  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="font-display text-4xl font-bold">My orders</h1>
      <form className="mt-4 flex flex-wrap items-center gap-3" onSubmit={async (e) => {
        e.preventDefault();
        try {
          await send("/api/orders/claim", { number });
          setNumber("");
          setMessage("Order added");
          setVersion((v) => v + 1);
        } catch (problem) { setMessage((problem as Error).message); }
      }}>
        <label htmlFor="claim" className="w-full text-muted">Ordered at the counter with this mobile number? Enter the number on your bill within 24 hours of ordering.</label>
        <input id="claim" value={number} onChange={(e) => setNumber(e.target.value)} inputMode="numeric" maxLength={4} className="w-32 rounded-lg border border-line bg-card px-3 py-2" />
        <button disabled={number.length !== 4} className="rounded-full border border-gold px-4 py-2 disabled:opacity-50">Add order</button>
        <span role="status" className="text-gold-light">{message}</span>
      </form>
      {error && <p role="alert" className="mt-4">{error}</p>}
      {!error && !orders && <p className="mt-4 text-muted">Loading…</p>}
      {orders?.length === 0 && <p className="mt-4 text-muted">No orders yet. Add food from the menu.</p>}
      {orders?.map((o) => (
        <article key={o._id} className="mt-5 rounded-2xl border border-line bg-card p-5">
          <h2 className="font-display text-3xl font-bold text-gold-light">{["Expired", "Cancelled"].includes(o.status) ? `${o.status} order` : o.number}</h2>
          <p>{o.type} · {o.status} · Payment {o.paymentStatus.toLowerCase()}</p>
          <ul className="mt-2 text-muted">
            {o.items.map((i, n) => <li key={n}>{i.quantity} × {i.name}{i.options.length > 0 && ` (${i.options.map((x) => x.name).join(", ")})`}</li>)}
          </ul>
          {o.note && <p className="text-muted">Note: {o.note}</p>}
          <p className="mt-2 font-semibold">{formatMoney(o.totalPaise)}</p>
          {o.paymentStatus === "Paid" && <button type="button" onClick={() => setReceipt(receipt === o._id ? "" : o._id)} className="text-gold underline">{receipt === o._id ? "Hide receipt" : "Receipt"}</button>}
          {receipt === o._id && <Receipt order={o} />}
        </article>
      ))}
    </main>
  );
}
