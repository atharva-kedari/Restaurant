import Link from "next/link";

const panels = [
  { id: "cart", label: "Cart", text: "Your cart is empty. Adding food arrives in Milestone 5." },
  { id: "signin", label: "Sign in", text: "Mobile number sign-in arrives in Milestone 6." },
];

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
        <Link href="/" className="font-display text-xl font-bold text-gold">Ember &amp; Gold</Link>
        <div className="flex gap-2">
          {panels.map((p) => (
            <button key={p.id} type="button" popoverTarget={p.id} className="rounded-full border border-gold px-4 py-1.5 text-gold-light hover:bg-card">{p.label}</button>
          ))}
        </div>
      </div>
      {panels.map((p) => (
        <div key={p.id} id={p.id} popover="auto" className="m-auto max-w-xs rounded-2xl border border-gold bg-card p-6 text-ink backdrop:bg-bg/70">
          <p>{p.text}</p>
          <button type="button" popoverTarget={p.id} popoverTargetAction="hide" className="mt-4 rounded-full bg-gold px-5 py-2 font-semibold text-bg">Close</button>
        </div>
      ))}
    </header>
  );
}
