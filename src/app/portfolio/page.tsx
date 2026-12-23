import type { Metadata } from "next";
import Link from "next/link";
import { InlineScript } from "@/components/ui/InlineScript";
import { siteConfig } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

// Share address for social apps that still hold an old preview of the Home URL.
// It must not redirect over HTTP or by meta refresh: crawlers would follow it
// back to Home and show the preview they saved. People move on by script.
export const metadata: Metadata = {
  ...pageMetadata({
    title: siteConfig.title,
    description: siteConfig.description,
    path: "/portfolio",
    useSiteImage: false,
  }),
  robots: { index: false },
};

export default function PortfolioSharePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#cfe3e6] px-5">
      <InlineScript html={'location.replace("/"+location.search+location.hash)'} />
      <Link href="/" className="font-hand text-4xl text-ink-950 underline">
        {siteConfig.brand.name}
      </Link>
    </main>
  );
}
