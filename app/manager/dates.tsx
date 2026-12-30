"use client";
export const today = () => new Date(Date.now() + 5.5 * 3_600_000).toISOString().slice(0, 10);
const back = (days: number) => new Date(Date.parse(today()) - days * 86_400_000).toISOString().slice(0, 10);
export const field = "rounded-lg border border-line bg-surface px-3 py-2";

export function Dates({ from, to, onChange }: { from: string; to: string; onChange: (from: string, to: string) => void }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <input type="date" value={from} onChange={(e) => onChange(e.target.value, to)} aria-label="From" className={field} />
      <input type="date" value={to} onChange={(e) => onChange(from, e.target.value)} aria-label="To" className={field} />
      {[["Today", today()], ["Last 7 days", back(6)], ["This month", `${today().slice(0, 8)}01`]].map(([label, start]) => (
        <button key={label} type="button" onClick={() => onChange(start, today())} className="underline">{label}</button>
      ))}
    </div>
  );
}
