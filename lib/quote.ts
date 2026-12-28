import { priceItem } from "./customization";
import type { MenuItem } from "./sample-menu";

export type QuoteRequestLine = { key: string; itemId: string; optionIds: string[]; quantity: number };
export type QuoteLine = { key: string; item?: MenuItem; labels: string[]; totalPaise: number; error?: string };

export function quoteCart(menu: MenuItem[], lines: QuoteRequestLine[]) {
  const quoted: QuoteLine[] = lines.map(({ key, itemId, optionIds, quantity }) => {
    const item = menu.find((i) => i.id === itemId);
    const failed = (error: string) => ({ key, item, labels: [], totalPaise: 0, error });
    if (!item?.available) return failed("This food is no longer available");
    try {
      const { unitPaise, labels } = priceItem(item.pricePaise, item.groups ?? [], optionIds);
      return { key, item, labels, totalPaise: unitPaise * quantity };
    } catch (e) {
      return failed((e as Error).message);
    }
  });
  return { lines: quoted, subtotalPaise: quoted.reduce((sum, l) => sum + l.totalPaise, 0) };
}
