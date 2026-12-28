"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <p>The menu didn’t load.</p>
      <button type="button" onClick={reset} className="mt-4 rounded-full bg-gold px-5 py-2 font-semibold text-bg">Try again</button>
    </main>
  );
}
