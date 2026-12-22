import type { Metadata } from "next";
import { Caveat_Brush, Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { SakugaScripts } from "@/components/sakuga/SakugaScripts";
import { siteConfig } from "@/data/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const handHero = Caveat_Brush({
  variable: "--font-hand-hero",
  subsets: ["latin"],
  weight: "400",
});

const voisRainy = localFont({
  src: "./fonts/Vois-Rainy.ttf",
  variable: "--font-vois-rainy",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: siteConfig.title,
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.brand.name,
    locale: "en_US",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${voisRainy.variable} ${handHero.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-surface-0 text-ink-950 selection:bg-brand-100 selection:text-brand-700"
      >
        <MotionProvider>{children}</MotionProvider>
        <SakugaScripts />
      </body>
    </html>
  );
}
