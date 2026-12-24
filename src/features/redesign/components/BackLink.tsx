"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

/** Where someone who opened the page from outside the site ends up. */
const FALLBACK = "/work";

interface NavigationHistory {
  currentEntry: { index: number } | null;
  entries: () => readonly { url: string | null }[];
}

/** True when the page before this one is on the site too. */
function cameFromThisSite() {
  const { navigation } = window as Window & { navigation?: NavigationHistory };
  if (navigation?.currentEntry) {
    const previous = navigation.entries()[navigation.currentEntry.index - 1];
    return Boolean(previous?.url);
  }
  return document.referrer.startsWith(window.location.origin);
}

/** Leads to the page the visitor came from, at the spot where they left it. */
export function BackLink({ className }: { className?: string }) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    const opensElsewhere =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (opensElsewhere || !cameFromThisSite()) return;
    event.preventDefault();
    router.back();
  }

  return (
    <Link href={FALLBACK} onClick={handleClick} data-no-curtain="" className={className}>
      <span aria-hidden="true">←</span> Back
    </Link>
  );
}
