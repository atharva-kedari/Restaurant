"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatMoney } from "../../../lib/money";
import type { summarize } from "../../../lib/report";
import { Dates, today } from "../dates";

const Chart = dynamic(() => import("./chart"), { ssr: false });
type Data = ReturnType<typeof summarize> & { counts: Record<string, number> };

export function Reports() {
  const [dates, setDates] = useState(() => ({ from: today(), to: today() }));
  const [result, setResult] = useState<{ query: string; data?: Data; error?: string }>({ query: "" });
  const query = new URLSearchParams(dates).toString();

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/admin/reports?${query}`, { signal: controller.signal })
      .then(async (res) => { const body = await res.json(); setResult(res.ok ? { query, data: body } : { query, error: body.error }); })
      .catch(() => { if (!controller.signal.aborted) setResult({ query, error: "Reports are unavailable" }); });
    return () => controller.abort();
  }, [query]);

  const data = result.query === query ? result.data : undefined;
  const card = "rounded-2xl border border-line bg-card p-4";
  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <Link href="/manager" className="text-gold underline">Back to menu</Link>
      <h1 className="font-display text-3xl font-bold">Sales reports</h1>
      <Dates {...dates} onChange={(from, to) => setDates({ from, to })} />
      {!data ? <p className="mt-4">{result.query === query ? result.error : "Loading…"}</p> : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {[["Cash sales", formatMoney(data.paise)], ["Paid orders", data.orders], ["Average order", formatMoney(data.averagePaise)], ["Discounts", formatMoney(data.discountPaise)],
              ["Pending payment now", data.counts["Awaiting Payment"]], ["Preparing now", data.counts.Preparing], ["Ready now", data.counts.Ready], ["Completed / cancelled", `${data.counts.Completed} / ${data.counts.Cancelled}`]].map(([label, value]) => (
              <div key={label} className={card}><p className="text-muted">{label}</p><p className="text-2xl font-bold">{value}</p></div>
            ))}
          </div>
          <a href={`/api/admin/reports?${query}&format=csv`} className="mt-4 inline-block rounded-full bg-gold px-5 py-2 font-semibold text-bg">Download CSV</a>
          <h2 className="mt-6 font-semibold text-gold">Sales by day</h2><Chart data={data.days} />
          <h2 className="mt-4 font-semibold text-gold">Peak hours</h2><Chart data={data.hours} />
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {([["Best sellers", data.foods], ["Categories", data.categories], ["Website or counter", data.sources], ["Dine in or takeaway", data.types], ["By cashier", data.cashiers]] as const).map(([title, rows]) => (
              <section key={title} className={card}>
                <h2 className="font-semibold text-gold">{title}</h2>
                {rows.map((r) => <p key={r.name} className="flex justify-between"><span>{r.name} × {r.count}</span><span>{formatMoney(r.paise)}</span></p>)}
              </section>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
