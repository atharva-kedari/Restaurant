export type Sale = { number: string; paidAt: Date; source: string; type: string; totalPaise: number; discountPaise?: number; cashier: string; items: { itemId: string; name: string; quantity: number; totalPaise: number }[] };

const india = (date: Date) => new Date(date.getTime() + 5.5 * 3_600_000).toISOString();

function group(rows: [string, number, number][]) {
  const totals = new Map<string, { name: string; count: number; paise: number }>();
  for (const [name, count, paise] of rows) {
    const t = totals.get(name) ?? { name, count: 0, paise: 0 };
    totals.set(name, { name, count: t.count + count, paise: t.paise + paise });
  }
  return [...totals.values()].sort((a, b) => b.paise - a.paise);
}

/** Totals for confirmed, paid sales. Days and hours are Indian time. */
export function summarize(sales: Sale[], categoryOf: Map<string, string>) {
  const paise = sales.reduce((sum, s) => sum + s.totalPaise, 0);
  const lines = sales.flatMap((s) => s.items);
  return {
    orders: sales.length, paise, discountPaise: sales.reduce((sum, s) => sum + (s.discountPaise ?? 0), 0), averagePaise: sales.length ? Math.round(paise / sales.length) : 0,
    days: group(sales.map((s) => [india(s.paidAt).slice(0, 10), 1, s.totalPaise])).sort((a, b) => a.name.localeCompare(b.name)),
    hours: group(sales.map((s) => [`${india(s.paidAt).slice(11, 13)}:00`, 1, s.totalPaise])).sort((a, b) => a.name.localeCompare(b.name)),
    foods: group(lines.map((l) => [l.name, l.quantity, l.totalPaise])).slice(0, 10),
    categories: group(lines.map((l) => [categoryOf.get(l.itemId) ?? "Other", l.quantity, l.totalPaise])),
    sources: group(sales.map((s) => [s.source, 1, s.totalPaise])),
    types: group(sales.map((s) => [s.type, 1, s.totalPaise])),
    cashiers: group(sales.map((s) => [s.cashier, 1, s.totalPaise])),
  };
}

/** Quotes every cell and defuses text that a spreadsheet would run as a formula. */
export const csvCell = (value: string | number) => `"${String(value).replace(/^([=+\-@\t\r])/, "'$1").replaceAll('"', '""')}"`;

export const toCsv = (sales: Sale[]) =>
  [["Order", "Paid at (IST)", "Source", "Type", "Total (INR)", "Cashier"], ...sales.map((s) => [s.number, india(s.paidAt).slice(0, 19).replace("T", " "), s.source, s.type, (s.totalPaise / 100).toFixed(2), s.cashier])]
    .map((row) => row.map(csvCell).join(",")).join("\r\n");
