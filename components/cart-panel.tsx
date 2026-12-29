"use client";
import { useEffect, useState } from "react";
import { setCart, useCart } from "../lib/cart-store";
import { formatMoney } from "../lib/money";
import type { QuoteLine } from "../lib/quote";
import { Checkout } from "./checkout";
import { CustomizeDialog } from "./customize-dialog";

type Quote = { body: string; data?: { lines: QuoteLine[]; subtotalPaise: number } };

export function CartPanel() {
  const cart = useCart();
  const [quote, setQuote] = useState<Quote>({ body: "" });
  const [opened, setOpened] = useState(0);
  const [editing, setEditing] = useState("");
  const [placed, setPlaced] = useState("");
  const body = JSON.stringify({ lines: cart });
  const count = cart.reduce((sum, l) => sum + l.quantity, 0);

  useEffect(() => {
    if (!cart.length) return;
    const controller = new AbortController();
    fetch("/api/cart/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: controller.signal })
      .then(async (res) => { if (!res.ok) throw new Error(); setQuote({ body, data: await res.json() }); })
      .catch(() => { if (!controller.signal.aborted) setQuote({ body }); });
    return () => controller.abort();
  }, [body, cart.length, opened]);

  const current = quote.body === body;
  const small = "rounded-full border border-line px-3 py-1";

  return (
    <>
      <button type="button" popoverTarget="cart" className="rounded-full border border-gold px-4 py-1.5 text-gold-light hover:bg-card">Cart{count > 0 && ` (${count})`}</button>
      <div id="cart" popover="auto" onToggle={() => setOpened((n) => n + 1)} className="m-auto max-h-[85vh] w-[min(28rem,92vw)] overflow-y-auto rounded-2xl border border-gold bg-card p-6 text-ink backdrop:bg-bg/70">
        <h2 className="font-display text-2xl font-bold">Your cart</h2>
        {!cart.length && placed ? (
          <div className="mt-3 text-center">
            <p>Show this number at the counter and pay cash within 60 minutes.</p>
            <p className="font-display text-6xl font-extrabold text-gold-light">{placed}</p>
            <a href="/orders" className="text-gold underline">Track my order</a>
          </div>
        ) : !cart.length ? <p className="mt-3 text-muted">Your cart is empty. Add some food from the menu.</p>
          : !current ? <p className="mt-3 text-muted">Checking prices…</p>
          : !quote.data ? <p className="mt-3">Prices didn’t load. Close the cart and open it to try again.</p>
          : (
            <>
              <ul>
                {quote.data.lines.map((q) => {
                  const line = cart.find((l) => l.key === q.key);
                  if (!line) return null;
                  const change = (quantity: number) => setCart(cart.map((l) => (l === line ? { ...l, quantity } : l)));
                  return (
                    <li key={q.key} className="border-b border-line py-3">
                      <div className="flex justify-between gap-3"><span className="font-semibold">{q.item?.name ?? "Removed item"}</span><span>{formatMoney(q.totalPaise)}</span></div>
                      <p className="text-muted">{q.labels.join(", ")}</p>
                      {q.error && <p role="alert" className="text-gold-light">{q.error}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button type="button" aria-label="Decrease quantity" disabled={line.quantity <= 1} onClick={() => change(line.quantity - 1)} className={small}>−</button>
                        <span>{line.quantity}</span>
                        <button type="button" aria-label="Increase quantity" disabled={line.quantity >= 20} onClick={() => change(line.quantity + 1)} className={small}>+</button>
                        {q.item?.available && q.item.groups?.length ? <button type="button" onClick={() => setEditing(q.key)} className={small}>Edit</button> : null}
                        <button type="button" onClick={() => setCart(cart.filter((l) => l !== line))} className={small}>Remove</button>
                      </div>
                      {editing === q.key && q.item && (
                        <CustomizeDialog item={q.item} initial={line.optionIds} action="Save" onClose={() => setEditing("")}
                          onSave={(optionIds) => setCart(cart.map((l) => (l === line ? { ...l, optionIds } : l)))} />
                      )}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 flex justify-between text-lg font-bold"><span>Subtotal</span><span className="text-gold-light">{formatMoney(quote.data.subtotalPaise)}</span></p>
              <Checkout totalPaise={quote.data.subtotalPaise} blocked={quote.data.lines.some((l) => l.error)} onPlaced={setPlaced} />
            </>
          )}
        <button type="button" popoverTarget="cart" popoverTargetAction="hide" className="mt-4 rounded-full bg-gold px-5 py-2 font-semibold text-bg">Close</button>
      </div>
    </>
  );
}
