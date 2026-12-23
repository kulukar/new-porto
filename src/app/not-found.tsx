import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: `Page not found — ${siteConfig.brand.name}`,
};

/** This page has no contact section, so Contact goes to the one on Home. */
const navigation = siteConfig.navigation.map((item) =>
  item.href.startsWith("#") ? { ...item, href: `/${item.href}` } : item,
);

const linkBase =
  "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

export default function NotFound() {
  return (
    <div className="sakuga-on-dark relative flex min-h-screen flex-col bg-charcoal-950 text-surface-0">
      <Navbar
        brand={siteConfig.brand}
        navigation={navigation}
        resumeAction={siteConfig.resumeAction}
        activeHref=""
        tone="dark"
      />

      <main className="flex flex-1 items-center pt-28 pb-20 sm:pt-32">
        <Container className="max-w-5xl">
          <div className="flex flex-col-reverse items-center gap-10 sm:flex-row sm:justify-between">
            <div className="max-w-md text-center sm:text-left">
              <span className="text-sm text-white/50 tabular-nums">
                404
              </span>
              <h1 className="mt-3 font-title text-[clamp(2.5rem,6vw,4.5rem)] font-normal leading-[0.95] text-surface-0">
                NOTHING HERE
              </h1>
              <p className="mt-5 text-base leading-[1.65] text-white/72">
                The link might be old, or the page has moved. Try the homepage,
                or have a look at my work.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3 sm:justify-start">
                <Link
                  href="/"
                  className={`${linkBase} bg-surface-0 text-charcoal-950 hover:bg-white/85`}
                >
                  Back to home
                </Link>
                <Link
                  href="/work"
                  className={`${linkBase} border border-white/20 text-surface-0 hover:border-white/45`}
                >
                  See my work
                </Link>
              </div>
            </div>

            <Image
              src="/images/about/karakter-casual.webp"
              alt=""
              width={1792}
              height={2388}
              sizes="(max-width: 640px) 50vw, 260px"
              className="h-auto w-44 select-none sm:w-60"
            />
          </div>
        </Container>
      </main>
    </div>
  );
}
