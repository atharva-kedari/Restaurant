import { cached, ttl } from "./cache";
import { getCategories, getMenu } from "./menu-repository";

// Display only. Quotes, orders and payments call getMenu directly, so they always use MongoDB prices.
export const publicCategories = () => cached("categories", ttl("CATEGORIES", 900), getCategories);
export const publicMenu = () => cached("all", ttl("MENU", 300), () => getMenu({ limit: 200 }));
export const publicSearch = (q: string, category: string) =>
  cached(`search:${encodeURIComponent(q.trim().toLowerCase())}:${category}`, ttl("SEARCH", 60), () => getMenu({ q, category }));
