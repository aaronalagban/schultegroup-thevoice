import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const serif = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const HEAD_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js','is-sealed','pass-light');if('scrollRestoration' in history)history.scrollRestoration='manual';window.scrollTo(0,0);})();`;

export const metadata: Metadata = {
  title: "The Voice of Schulte Group — Duets",
  description: "An evening unlike any other. December 7, 2026, 4:30 PM (PHT) — Year-end holiday party.",
};

export const viewport: Viewport = {
  themeColor: "#0a0809",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before first paint: enables reveal states and hangs the
            All Access pass entrance, which plays on every load. */}
        <script dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
