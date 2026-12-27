import { menu, type MenuItem } from "./sample-menu";

export const RESULT_LIMIT = 24;

export function searchMenu(q: string, category = ""): MenuItem[] {
  const needle = q.trim().toLowerCase();
  return menu
    .filter((i) => i.name.toLowerCase().includes(needle) && (!category || i.categoryId === category))
    .slice(0, RESULT_LIMIT);
}
