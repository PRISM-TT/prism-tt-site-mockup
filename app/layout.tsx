import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/session/SessionProvider";
import { SiteMotion } from "@/components/site-motion/SiteMotion";

/*
 * VERIFIED Chroma body/mono stack: the live site loads Geist (sans) and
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
    "Official event website for Triad Tactics: AI Game Arena, organized by Chroma, the Computing & AI Student Club.",
};

/* VERIFIED live-site chrome: theme-color #000000, dark color-scheme. */
export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    /* VERIFIED: live site renders <html class="dark">. */
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <SessionProvider>{children}</SessionProvider>
        <SiteMotion />
      </body>
    </html>
  );
}
