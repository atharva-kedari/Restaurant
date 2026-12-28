import type { Group } from "./customization";

// Temporary sample data. MongoDB replaces this in Milestone 4.
export const categories = [
  { id: "burgers", name: "Burgers" },
  { id: "pizza", name: "Pizza" },
  { id: "chicken", name: "Fried chicken" },
  { id: "sandwiches", name: "Sandwiches" },
  { id: "desserts", name: "Desserts" },
  { id: "drinks", name: "Drinks" },
  { id: "sides", name: "Fries and sides" },
  { id: "combos", name: "Combo meals" },
] as const;

export type MenuItem = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  pricePaise: number;
  available: boolean;
  featured?: boolean;
  imageUrl?: string;
  groups?: Group[];
};

const item = (categoryId: MenuItem["categoryId"], id: string, name: string, rupees: number, description: string, extra: Partial<MenuItem> = {}): MenuItem =>
  ({ id, categoryId, name, description, pricePaise: rupees * 100, available: true, ...extra });

export const menu: MenuItem[] = [
  item("burgers", "paneer-burger", "Smoked paneer burger", 220, "Crisp paneer, onion and smoky mayo.", { featured: true }),
  item("burgers", "chicken-burger", "Chicken burger", 450, "Fried chicken fillet with garlic sauce."),
  item("pizza", "margherita", "Margherita pizza", 299, "Tomato, mozzarella and basil.", { featured: true }),
  item("chicken", "crispy-chicken", "Crispy fried chicken", 349, "Four pieces, spiced and crunchy.", { featured: true }),
  item("sandwiches", "grilled-veg", "Grilled veg sandwich", 160, "Peppers, cheese and green chutney."),
  item("desserts", "brownie", "Chocolate brownie", 140, "Warm and fudgy.", { available: false }),
  item("drinks", "lime-soda", "Fresh lime soda", 90, "Sweet, salted or both."),
  item("sides", "masala-fries", "Masala fries", 130, "Tossed in house spice."),
  item("combos", "burger-combo", "Paneer burger combo", 350, "Burger, fries and a drink."),
];
