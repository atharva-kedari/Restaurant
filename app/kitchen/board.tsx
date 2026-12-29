"use client";
import { useCallback, useEffect, useState } from "react";
import { send } from "../cashier/send";

type Ticket = { _id: string; number: string; type: string; status: string; note?: string; paidAt: string; items: { name: string; quantity: number; options: { name: string }[] }[] };
const columns = [["Confirmed", "New"], ["Preparing", "Preparing"], ["Ready", "Ready"]];

export function Board() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [now, setNow] = useState(0);
  const [offline, setOffline] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (document.hidden) return;
    try {
      const res = await fetch("/api/kitchen/orders");
      if (res.status === 401) return location.reload();
      if (!res.ok) throw new Error();
      setTickets((await res.json()).orders);
      setNow(Date.now());
      setOffline("");
    } catch {
      setOffline("Connection lost. The orders below may be out of date.");
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 5000);
    document.addEventListener("visibilitychange", load);
    return () => { clearTimeout(first); clearInterval(timer); document.removeEventListener("visibilitychange", load); };
  }, [load]);

  async function act(work: Promise<unknown>) {
    setError("");
    try { await work; } catch (e) { setError((e as Error).message); }
    await load();
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <h1 className="font-display text-3xl font-bold">Kitchen</h1>
      {[offline, error].map((m) => m && <p key={m} role="alert" className="mt-2 text-gold-light">{m}</p>)}
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {columns.map(([status, title]) => {
          const list = tickets.filter((t) => t.status === status);
          return (
            <section key={status}>
              <h2 className="border-b border-gold pb-1 font-semibold text-gold">{title} ({list.length})</h2>
              {list.map((t) => (
                <article key={t._id} className="mt-3 rounded-2xl border border-line bg-card p-4">
                  <p className="font-display text-4xl font-bold text-gold-light">{t.number}</p>
                  <p className="text-muted">{t.type} · {Math.max(0, Math.floor((now - Date.parse(t.paidAt)) / 60000))} min</p>
                  <ul className="mt-2">
                    {t.items.map((i, n) => <li key={n}><strong>{i.quantity} × {i.name}</strong><span className="block text-muted">{i.options.map((o) => o.name).join(", ")}</span></li>)}
                  </ul>
                  {t.note && <p className="mt-2 rounded-lg border border-gold p-2">Note: {t.note}</p>}
                  <button type="button" className="mt-3 w-full rounded-full bg-gold py-2 font-semibold text-bg"
                    onClick={() => act(status === "Ready" ? send(`/api/orders/${t._id}/complete`, {}) : send(`/api/kitchen/orders/${t._id}`, { status: status === "Confirmed" ? "Preparing" : "Ready" }, "PATCH"))}>
                    {status === "Confirmed" ? "Start preparing" : status === "Preparing" ? "Mark ready" : t.type === "Dine In" ? "Mark served" : "Mark collected"}
                  </button>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </main>
  );
}
