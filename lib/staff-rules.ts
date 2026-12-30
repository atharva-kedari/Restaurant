export const ROLES = ["owner", "manager", "cashier", "kitchen"] as const;
export type Role = (typeof ROLES)[number];

/** Owners manage everyone. Managers manage only cashiers and kitchen staff. */
export function canManage(actor: Role, current: Role | undefined, next: Role) {
  if (actor === "owner") return true;
  const junior = (role: Role) => role === "cashier" || role === "kitchen";
  return actor === "manager" && junior(next) && (!current || junior(current));
}
