import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { HeroBackdrop } from "@/components/hero-backdrop";
import "./globals.css";

/*
 * VERIFIED PRISM body/mono stack: the live site loads Geist (sans) and
 * JetBrains Mono (mono) via next/font. This scaffold already wires the
 * Geist pair; JetBrains Mono / Instrument Sans loaders are deferred until
 * mono/body text is actually implemented (no unused font payloads).
 * Display type ("Heal the Web" / "Heal the Web B") loads via @font-face
 * from the authorized files in public/fonts (see globals.css).
 */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Triad Tactics: AI Game Arena",
  description:
    "Official event website for Triad Tactics: AI Game Arena, organized by PRISM, the Computing & AI Student Club.",
};

/* VERIFIED live-site chrome: theme-color #000000, dark color-scheme. */
export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    /* VERIFIED: live site renders <html class="dark">. */
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {/*
         * No shared split-shell: Triad Tactics pages own their full-width
         * composition (PRISM-inspired, not PRISM-recreated). Pages render
         * directly. No Navbar / Countdown / GameCard / routes here by design.
         * Exception: the single HeroBackdrop instance (fixed, z -1) lives
         * here so it persists across navigations without restarting.
         */}
        <HeroBackdrop />
        {children}
      </body>
    </html>
  );
}
