import Link from "next/link";
import { AccountButton } from "./account-button";
import { CartPanel } from "./cart-panel";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
        <Link href="/" className="font-display text-xl font-bold text-gold">Ember &amp; Gold</Link>
        <div className="flex items-center gap-2">
          <CartPanel />
          <AccountButton />
        </div>
      </div>
    </header>
  );
}
