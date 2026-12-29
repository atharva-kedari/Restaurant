"use client";
import { Show, SignInButton } from "@clerk/nextjs";
import { useRef, useState } from "react";
import { setCart, useCart } from "../lib/cart-store";
import { clerkEnabled } from "../lib/clerk-enabled";

const gold = "mt-3 w-full rounded-full bg-gold px-5 py-2 font-semibold text-bg disabled:opacity-50";

export function Checkout({ totalPaise, blocked, onPlaced }: { totalPaise: number; blocked: boolean; onPlaced: (number: string) => void }) {
  const cart = useCart();
  const [type, setType] = useState("Dine In");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const attempt = useRef({ body: "", key: "" });
  if (!clerkEnabled) return <p className="text-muted">Ordering needs sign-in to be set up.</p>;

  async function place() {
    setBusy(true);
    setError("");
    const order = JSON.stringify({ type, lines: cart, expectedPaise: totalPaise });
    // The same order keeps the same key, so a retry can't create a duplicate.
    if (attempt.current.body !== order) attempt.current = { body: order, key: `${Date.now()}-${Math.random().toString(36).slice(2)}` };
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...JSON.parse(order), idempotencyKey: attempt.current.key }) });
      const data: { number?: string; error?: string } = await res.json();
      if (!res.ok || !data.number) setError(data.error ?? "The order didn’t go through.");
      else { onPlaced(data.number); setCart([]); }
    } catch {
      setError("No connection. Try again.");
    }
    setBusy(false);
  }

  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal" withSignUp>
          <button type="button" popoverTarget="cart" popoverTargetAction="hide" className={gold}>Sign in to order</button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <fieldset className="mt-3 flex gap-5">
          <legend className="sr-only">Order type</legend>
          {["Dine In", "Takeaway"].map((t) => (
            <label key={t} className="flex gap-2"><input type="radio" name="type" checked={type === t} onChange={() => setType(t)} />{t}</label>
          ))}
        </fieldset>
        {error && <p role="alert" className="mt-2 text-gold-light">{error}</p>}
        <button type="button" disabled={busy || blocked} onClick={place} className={gold}>{busy ? "Placing order…" : "Place order"}</button>
      </Show>
    </>
  );
}
