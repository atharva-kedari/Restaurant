"use client";
import Link from "next/link";
import { useState } from "react";
import type { Coupon } from "../../../lib/discount";
import type { Offer, Settings } from "../../../lib/settings";
import { send } from "../../cashier/send";
import { field } from "../dates";

function Save({ read, children }: { read: (data: FormData) => object; children: React.ReactNode }) {
  const [message, setMessage] = useState("");
  return (
    <form className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-card p-4" onSubmit={async (e) => {
      e.preventDefault();
      try { await send("/api/admin/promos", read(new FormData(e.currentTarget))); location.reload(); } catch (problem) { setMessage((problem as Error).message); }
    }}>
      {children}
      <button className="rounded-full bg-gold px-5 py-2 font-semibold text-bg">Save</button>
      <span role="alert" className="text-gold-light">{message}</span>
    </form>
  );
}
const active = (on: boolean) => <label className="flex gap-2"><input type="checkbox" name="active" defaultChecked={on} />Active</label>;

export function Promos({ settings, coupons, offers }: { settings: Settings; coupons: Coupon[]; offers: Offer[] }) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <Link href="/manager" className="text-gold underline">Back to menu</Link>
      <h1 className="font-display text-3xl font-bold">Offers, coupons and tax</h1>
      <Save read={(d) => ({ what: "settings", restaurantName: d.get("restaurantName"), gstPercent: Number(d.get("gstPercent")), gstin: d.get("gstin") })}>
        <label>Name <input name="restaurantName" required defaultValue={settings.restaurantName} className={field} /></label>
        <label>GST % included in prices <input name="gstPercent" type="number" min="0" max="40" step="0.01" defaultValue={settings.gstPercent} className={`${field} w-24`} /></label>
        <label>GSTIN <input name="gstin" maxLength={15} defaultValue={settings.gstin} className={field} /></label>
      </Save>
      <h2 className="mt-6 font-semibold text-gold">Coupons (value is percent, or rupees for flat)</h2>
      {[...coupons, undefined].map((c) => (
        <Save key={c?.code ?? "new"} read={(d) => ({ what: "coupon", code: c?.code ?? d.get("code"), kind: d.get("kind"), value: Math.round(Number(d.get("value")) * (d.get("kind") === "flat" ? 100 : 1)), minPaise: Math.round(Number(d.get("min")) * 100), expiresOn: d.get("expiresOn"), active: d.has("active") })}>
          {c ? <strong>{c.code}</strong> : <input name="code" required placeholder="New code" aria-label="Code" className={field} />}
          <select name="kind" defaultValue={c?.kind ?? "percent"} aria-label="Type" className={field}><option value="percent">percent</option><option value="flat">flat</option></select>
          <input name="value" type="number" required min="1" defaultValue={c && (c.kind === "flat" ? c.value / 100 : c.value)} aria-label="Value" placeholder="Value" className={`${field} w-24`} />
          <label>Minimum ₹ <input name="min" type="number" min="0" defaultValue={(c?.minPaise ?? 0) / 100} className={`${field} w-24`} /></label>
          <label>Last day <input name="expiresOn" type="date" defaultValue={c?.expiresOn} className={field} /></label>
          {active(c?.active ?? true)}
        </Save>
      ))}
      <h2 className="mt-6 font-semibold text-gold">Homepage offers</h2>
      {[...offers, undefined].map((o) => (
        <Save key={o?.title ?? "new"} read={(d) => ({ what: "offer", title: o?.title ?? d.get("title"), text: d.get("text"), active: d.has("active") })}>
          {o ? <strong>{o.title}</strong> : <input name="title" required placeholder="New offer title" aria-label="Title" className={field} />}
          <input name="text" maxLength={160} defaultValue={o?.text} aria-label="Offer text" placeholder="Details, e.g. use code SAVE10" className={`${field} min-w-64 flex-1`} />
          {active(o?.active ?? true)}
        </Save>
      ))}
    </main>
  );
}
