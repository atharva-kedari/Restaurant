/** Money is stored as whole paise (100 paise = 1 rupee) to avoid rounding errors. */
export function formatMoney(paise: number): string {
  if (!Number.isSafeInteger(paise)) throw new RangeError("Amount must be whole paise");
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(paise / 100);
}
