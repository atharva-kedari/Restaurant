import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { clerkEnabled } from "../lib/clerk-enabled";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "./globals.css";
import { SiteHeader } from "../components/site-header";

export const metadata: Metadata = { title: "Ember & Gold", description: "Order online, pay cash at the counter." };

const appearance = { variables: { colorPrimary: "#d4af37", colorBackground: "#1b1b1b", colorForeground: "#f5f2ea", colorMutedForeground: "#b5b0a6", colorInput: "#141414", colorInputForeground: "#f5f2ea", colorPrimaryForeground: "#0b0b0c", colorNeutral: "#f5f2ea" } };

export default function RootLayout({ children }: { children: ReactNode }) {
  const page = <><SiteHeader />{children}</>;
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {clerkEnabled ? <ClerkProvider appearance={appearance}>{page}</ClerkProvider> : page}
      </body>
    </html>
  );
}
