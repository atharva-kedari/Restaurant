import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "./globals.css";

export const metadata: Metadata = { title: "Ember & Gold", description: "Order online, pay cash at the counter." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b border-line bg-surface">
          <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
            <Link href="/" className="font-display text-xl font-bold text-gold">Ember &amp; Gold</Link>
            <Link href="/#how" className="text-muted hover:text-gold-light">How ordering works</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
