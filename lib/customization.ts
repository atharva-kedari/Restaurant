export type Option = { id: string; name: string; pricePaise: number; available: boolean };
export type Group = { id: string; name: string; min: number; max: number; options: Option[] };

const opt = (id: string, name: string, rupees = 0): Option => ({ id, name, pricePaise: rupees * 100, available: true });

export const sampleGroups: Group[] = [
  { id: "burger-size", name: "Size", min: 1, max: 1, options: [opt("burger-regular", "Regular"), opt("burger-large", "Large", 150)] },
  { id: "pizza-size", name: "Size", min: 1, max: 1, options: [opt("pizza-regular", "Regular"), opt("pizza-medium", "Medium", 150), opt("pizza-large", "Large", 300)] },
  { id: "extras", name: "Extras", min: 0, max: 2, options: [opt("cheese", "Extra cheese", 80), opt("dip", "Extra dip", 30)] },
  { id: "sauce", name: "Sauce", min: 0, max: 1, options: [opt("garlic", "Garlic sauce"), opt("chilli", "Chilli sauce")] },
  { id: "spice", name: "Spice level", min: 1, max: 1, options: [opt("mild", "Mild"), opt("spicy", "Spicy")] },
];

export const sampleAssignments: Record<string, string[]> = {
  "paneer-burger": ["burger-size", "extras", "sauce"],
  "chicken-burger": ["burger-size", "extras", "sauce"],
  margherita: ["pizza-size", "extras"],
  "crispy-chicken": ["spice", "sauce"],
};

/** The one pricing rule, used by the browser for estimates and by the server for the real price. */
export function priceItem(basePaise: number, groups: Group[], optionIds: string[]) {
  const chosen = groups.flatMap((g) => {
    const picked = g.options.filter((o) => optionIds.includes(o.id));
    if (picked.length < g.min || picked.length > g.max) throw new Error(`Check your choice for ${g.name}`);
    if (picked.some((o) => !o.available)) throw new Error("An option is no longer available");
    return picked;
  });
  if (chosen.length !== optionIds.length) throw new Error("An option is no longer offered");
  return { unitPaise: chosen.reduce((sum, o) => sum + o.pricePaise, basePaise), labels: chosen.map((o) => o.name) };
}
