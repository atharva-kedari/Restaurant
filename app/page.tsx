import { FoodCard } from "../components/food-card";
import { MenuSearch } from "../components/menu-search";
import { cached } from "../lib/cache";
import { activeOffers } from "../lib/settings";
import { publicCategories, publicMenu } from "../lib/public-menu";

const grid = "mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [categories, menu, offers] = await Promise.all([publicCategories(), publicMenu(), cached("offers", 300, activeOffers)]);
  return (
    <main className="mx-auto max-w-5xl px-5 pb-16">
      <section className="py-14 md:py-20">
        <h1 className="max-w-3xl font-display text-5xl font-extrabold leading-none md:text-7xl">Hot food, one number, no fuss.</h1>
        <p className="mt-5 max-w-md text-lg text-muted">Order ahead for dine in or takeaway, then pay cash at the counter.</p>
        <a href="#menu" className="mt-8 inline-block rounded-full bg-gold px-6 py-3 font-semibold text-bg hover:bg-gold-light">Browse the menu</a>
      </section>
      {offers.map((o) => (
        <aside key={o.title} className="mb-3 rounded-2xl border border-dashed border-gold bg-card p-5">
          <p className="font-semibold text-gold-light">{o.title}</p>
          <p className="text-muted">{o.text}</p>
        </aside>
      ))}
      <MenuSearch categories={categories}>
      <nav aria-label="Food categories" className="sticky top-0 z-10 -mx-5 mt-8 flex gap-2 overflow-x-auto bg-bg px-5 py-3">
        {categories.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="shrink-0 rounded-full border border-line px-4 py-2 hover:border-gold">{c.name}</a>
        ))}
      </nav>
      <section id="featured" className="scroll-mt-20 pt-8">
        <h2 className="font-display text-3xl font-bold">Popular right now</h2>
        <div className={grid}>{menu.filter((i) => i.featured).map((i) => <FoodCard key={i.id} item={i} />)}</div>
      </section>
      {categories.map((c) => (
        <section key={c.id} id={c.id} className="scroll-mt-20 pt-12">
          <h2 className="font-display text-3xl font-bold">{c.name}</h2>
          <div className={grid}>{menu.filter((i) => i.categoryId === c.id).map((i) => <FoodCard key={i.id} item={i} />)}</div>
        </section>
      ))}
      </MenuSearch>
    </main>
  );
}
