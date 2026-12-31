"use client";
import { useEffect, useState } from "react";
import { CustomizeDialog } from "../../components/customize-dialog";
import { formatMoney } from "../../lib/money";
import type { QuoteLine, QuoteRequestLine } from "../../lib/quote";
import type { MenuItem } from "../../lib/sample-menu";
import { Receipt, type Paid } from "./receipt";
import { send } from "./send";

const field = "rounded-lg border border-line bg-card px-3 py-2";
const button = "rounded-full border border-line px-4 py-2 disabled:opacity-50";
const gold = "rounded-full bg-gold px-5 py-2 font-semibold text-bg disabled:opacity-50";
const newKey = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
type Found = { couponCode?: string; _id: string; number: string; type: string; status: string; note?: string; lines?: QuoteRequestLine[] };

export function Pos({ menu }: { menu: MenuItem[] }) {
  const [lines, setLines] = useState<QuoteRequestLine[]>([]);
  const [order, setOrder] = useState<{ id: string; number: string }>();
  const [type, setType] = useState("Dine In");
  const [mobile, setMobile] = useState("");
  const [note, setNote] = useState("");
  const [handover, setHandover] = useState<Found>();
  const [couponCode, setCoupon] = useState("");
  const [search, setSearch] = useState("");
  const [number, setNumber] = useState("");
  const [cash, setCash] = useState("");
  const [picking, setPicking] = useState<MenuItem>();
  const [quote, setQuote] = useState<{ body: string; lines: QuoteLine[]; totalPaise: number; couponError: string }>();
  const [paid, setPaid] = useState<Paid>();
  const [key, setKey] = useState(newKey);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const body = JSON.stringify({ lines, couponCode });

  useEffect(() => {
    if (!lines.length) return;
    let stale = false;
    send<{ lines: QuoteLine[]; totalPaise: number; couponError: string }>("/api/cart/quote", { lines, couponCode })
      .then((data) => { if (!stale) setQuote({ body, ...data }); })
      .catch((e: Error) => { if (!stale) setError(e.message); });
    return () => { stale = true; };
  }, [body, lines, couponCode]);

  const current = lines.length && quote?.body === body ? quote : undefined;
  const total = current?.totalPaise ?? 0;
  const received = Math.round(Number(cash) * 100);
  const ready = current && !current.couponError && !current.lines.some((l) => l.error) && received >= total;

  function reset() { setLines([]); setOrder(undefined); setMobile(""); setCoupon(""); setNote(""); setHandover(undefined); setCash(""); setNumber(""); setPaid(undefined); setError(""); setKey(newKey()); }
  async function run(work: () => Promise<void>) {
    setBusy(true); setError("");
    try { await work(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  const add = (item: MenuItem, optionIds: string[]) => setLines((all) => [...all, { key: newKey(), itemId: item.id, optionIds, quantity: 1 }]);

  const find = () => run(async () => {
    const found = await send<Found>("/api/counter/lookup", { number });
    setHandover(found.status === "Ready" ? found : undefined);
    if (found.status === "Ready") return;
    if (found.status !== "Awaiting Payment") throw new Error(`Order ${found.number} is already ${found.status.toLowerCase()}`);
    if (!found.lines) throw new Error("This older order can’t be opened. Create it again.");
    setLines(found.lines); setType(found.type); setCoupon(found.couponCode ?? ""); setNote(found.note ?? ""); setOrder({ id: found._id, number: found.number });
  });

  const pay = () => run(async () => {
    let target = order;
    if (target) await send(`/api/counter/orders/${target.id}`, { lines, couponCode, expectedPaise: total }, "PATCH");
    else {
      target = await send<{ id: string; number: string }>("/api/counter/orders", { type, lines, couponCode, expectedPaise: total, idempotencyKey: key, mobile, note });
      setOrder(target);
    }
    setPaid(await send<Paid>("/api/counter/confirm", { id: target.id, expectedPaise: total, receivedPaise: received }));
  });

  if (paid) return <Receipt paid={paid} onNext={reset} />;

  return (
    <main className="mx-auto grid max-w-5xl gap-6 px-5 py-6 md:grid-cols-2">
      <section>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void find(); }}>
          <input value={number} onChange={(e) => setNumber(e.target.value)} inputMode="numeric" maxLength={4} aria-label="Order number" placeholder="Order number" className={`${field} w-full`} />
          <button disabled={busy || number.length !== 4} className={button}>Find</button>
        </form>
        {handover && (
          <button type="button" disabled={busy} className={`${gold} mt-3 w-full`} onClick={() => run(async () => { await send(`/api/orders/${handover._id}/complete`, {}); reset(); })}>
            Order {handover.number} is ready: mark {handover.type === "Dine In" ? "served" : "collected"}
          </button>
        )}
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search food" placeholder="Search food" className={`${field} mt-4 w-full`} />
        <ul className="mt-2 max-h-[60vh] overflow-y-auto">
          {menu.filter((i) => i.available && i.name.toLowerCase().includes(search.toLowerCase())).map((i) => (
            <li key={i.id}><button type="button" onClick={() => (i.groups?.length ? setPicking(i) : add(i, []))} className="flex w-full justify-between border-b border-line py-3 text-left hover:text-gold-light"><span>{i.name}</span><span>{formatMoney(i.pricePaise)}</span></button></li>
          ))}
        </ul>
        {picking && <CustomizeDialog item={picking} action="Add" onSave={(ids) => add(picking, ids)} onClose={() => setPicking(undefined)} />}
      </section>
      <section className="rounded-2xl border border-line bg-card p-4">
        <h1 className="font-display text-2xl font-bold">{order ? `Order ${order.number}` : "New counter order"}</h1>
        {!order && (
          <div className="mt-2 flex flex-wrap gap-2">
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Order type" className={field}><option>Dine In</option><option>Takeaway</option></select>
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} inputMode="tel" aria-label="Customer mobile" placeholder="Mobile (optional)" className={field} />
          </div>
        )}
        {order ? note && <p className="mt-2">Note: {note}</p> : <input value={note} maxLength={140} onChange={(e) => setNote(e.target.value)} aria-label="Cooking instructions" placeholder="Cooking note" className={`${field} mt-2 w-full`} />}
        <ul>
          {lines.map((line) => {
            const q = current?.lines.find((l) => l.key === line.key);
            const change = (by: number) => setLines(lines.map((l) => (l === line ? { ...l, quantity: Math.min(20, Math.max(1, l.quantity + by)) } : l)));
            return (
              <li key={line.key} className="border-b border-line py-2">
                <div className="flex justify-between"><span>{line.quantity} × {q?.item?.name ?? "…"}</span><span>{q && formatMoney(q.totalPaise)}</span></div>
                <p className="text-muted">{q?.error ?? q?.labels.join(", ")}</p>
                <div className="flex gap-2">
                  <button type="button" aria-label="Decrease quantity" onClick={() => change(-1)} className={button}>−</button>
                  <button type="button" aria-label="Increase quantity" onClick={() => change(1)} className={button}>+</button>
                  <button type="button" onClick={() => setLines(lines.filter((l) => l !== line))} className={button}>Remove</button>
                </div>
              </li>
            );
          })}
        </ul>
        <input value={couponCode} maxLength={20} onChange={(e) => setCoupon(e.target.value.trim().toUpperCase())} aria-label="Coupon code" placeholder="Coupon code" className={`${field} mt-2 w-full`} />
        {current?.couponError && <p role="alert">{current.couponError}</p>}
        <p className="mt-3 flex justify-between text-xl font-bold"><span>Total</span><span>{formatMoney(total)}</span></p>
        <input value={cash} onChange={(e) => setCash(e.target.value)} type="number" min="0" step="0.01" aria-label="Cash received in rupees" placeholder="Cash received (₹)" className={`${field} mt-2 w-full`} />
        <p className="mt-2">Change: {ready ? formatMoney(received - total) : "—"}</p>
        {error && <p role="alert" className="mt-2 text-gold-light">{error}</p>}
        <div className="mt-3 flex gap-2">
          <button type="button" disabled={busy || !ready} onClick={pay} className={gold}>Confirm cash payment</button>
          <button type="button" onClick={reset} className={button}>Clear</button>
          <button type="button" onClick={() => run(async () => { await send("/api/staff/logout", {}); location.reload(); })} className={button}>Sign out</button>
        </div>
      </section>
    </main>
  );
}
