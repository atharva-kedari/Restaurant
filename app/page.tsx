const steps = [
  ["Build your order", "Choose your food and how you want it made."],
  ["Get your number", "Verify your mobile and receive a four-digit order number."],
  ["Pay at the counter", "Pay cash, and the kitchen starts cooking."],
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-5">
      <section className="grid items-center gap-10 py-16 md:grid-cols-[3fr_2fr] md:py-24">
        <div>
          <h1 className="font-display text-5xl font-extrabold leading-none md:text-7xl">Hot food, one number, no fuss.</h1>
          <p className="mt-5 max-w-md text-lg text-muted">Order ahead for dine in or takeaway, then pay cash at the counter.</p>
          <a href="#how" className="mt-8 inline-block rounded-full bg-gold px-6 py-3 font-semibold text-bg hover:bg-gold-light">See how it works</a>
        </div>
        <figure className="rounded-2xl border border-dashed border-gold bg-card p-8 text-center">
          <p className="font-display text-7xl font-extrabold tracking-wider text-gold-light">4827</p>
          <figcaption className="mt-3 text-muted">A sample order number</figcaption>
        </figure>
      </section>
      <section id="how" className="border-t border-line py-12">
        <h2 className="font-display text-3xl font-bold">How ordering works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title}>
              <h3 className="font-semibold text-gold">{i + 1}. {title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
