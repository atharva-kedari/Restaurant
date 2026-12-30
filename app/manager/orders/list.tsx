"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney } from "../../../lib/money";
import { send } from "../../cashier/send";
import { Dates, field, today } from "../dates";

type Row = { _id: string; number: string; source: string; type: string; status: string; paymentStatus: string; totalPaise: number; createdAt: string; cancelReason?: string; items: { name: string; quantity: number }[] };
const choices = { source: ["website", "counter"], type: ["Dine In", "Takeaway"], paymentStatus: ["Pending", "Paid", "Refunded", "Cancelled"] };
const labels = { source: "Any source", type: "Any order type", paymentStatus: "Any payment" };

export function OrderList() {
  const [filter, setFilter] = useState(() => ({ from: today(), to: today(), source: "", type: "", paymentStatus: "" }));
  const [rows, setRows] = useState<Row[]>([]);
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0);
  const query = new URLSearchParams(filter).toString();

  useEffect(() => {
    let stale = false;
    fetch(`/api/admin/orders?${query}`).then(async (res) => {
      const body = await res.json();
      if (stale) return;
      setRows(body.orders ?? []);
      setMessage(body.error ?? "");
    }).catch(() => { if (!stale) setMessage("Orders are unavailable"); });
    return () => { stale = true; };
  }, [query, version]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <Link href="/manager" className="text-gold underline">Back to menu</Link>
      <h1 className="font-display text-3xl font-bold">Orders</h1>
      <Dates from={filter.from} to={filter.to} onChange={(from, to) => setFilter({ ...filter, from, to })} />
      <div className="mt-3 flex flex-wrap gap-3">
        {(Object.keys(choices) as (keyof typeof choices)[]).map((key) => (
          <select key={key} value={filter[key]} onChange={(e) => setFilter({ ...filter, [key]: e.target.value })} aria-label={labels[key]} className={field}>
            <option value="">{labels[key]}</option>
            {choices[key].map((c) => <option key={c}>{c}</option>)}
          </select>
        ))}
      </div>
      <p role="alert" className="mt-3 text-gold-light">{message}</p>
      {!rows.length && !message && <p className="text-muted">No orders match these filters.</p>}
      {rows.map((o) => (
        <article key={o._id} className="mt-3 rounded-2xl border border-line bg-card p-4">
          <p className="font-bold">{o.number} · {o.status} · {o.paymentStatus} · {formatMoney(o.totalPaise)}</p>
          <p className="text-muted">{new Date(o.createdAt).toLocaleString("en-IN")} · {o.source} · {o.type}</p>
          <p>{o.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}</p>
          {o.cancelReason && <p className="text-muted">Cancelled: {o.cancelReason}</p>}
          {!["Completed", "Cancelled", "Expired"].includes(o.status) && (
            <form className="mt-2 flex flex-wrap gap-2" onSubmit={async (e) => {
              e.preventDefault();
              const reason = new FormData(e.currentTarget).get("reason");
              try { await send(`/api/admin/orders/${o._id}/cancel`, { reason }); setVersion((v) => v + 1); } catch (problem) { setMessage((problem as Error).message); }
            }}>
              <input name="reason" required minLength={3} maxLength={200} aria-label="Reason for cancelling" placeholder="Reason for cancelling" className={`${field} flex-1`} />
              <button className="rounded-full border border-gold px-4 py-2">{o.paymentStatus === "Paid" ? "Cancel and refund cash" : "Cancel order"}</button>
            </form>
          )}
        </article>
      ))}
    </main>
  );
}
