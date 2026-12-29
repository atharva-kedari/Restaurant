import type { QuoteLine, QuoteRequestLine } from "./quote";

export const UNPAID_MINUTES = 60;
export const MAX_UNPAID_ORDERS = 3;

/** Picks a random free number from 1000 to 9999, or null when all are reserved. */
export function pickNumber(used: Set<string>, random = Math.random): string | null {
  const free: string[] = [];
  for (let n = 1000; n <= 9999; n++) if (!used.has(String(n))) free.push(String(n));
  return free.length ? free[Math.floor(random() * free.length)] : null;
}

/** Copies names and prices into the order, so later menu changes never alter it. */
export function snapshot(quoted: QuoteLine[], lines: QuoteRequestLine[]) {
  return quoted.map((q, index) => {
    const { itemId, optionIds, quantity } = lines[index];
    const options = (q.item!.groups ?? []).flatMap((g) => g.options).filter((o) => optionIds.includes(o.id))
      .map(({ name, pricePaise }) => ({ name, pricePaise }));
    return { itemId, name: q.item!.name, basePaise: q.item!.pricePaise, options, quantity, totalPaise: q.totalPaise };
  });
}
