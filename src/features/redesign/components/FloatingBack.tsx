"use client";

import { useEffect, useState } from "react";
import { BackLink } from "@/features/redesign/components/BackLink";
import { cn } from "@/lib/cn";

/** The way back, for when the one at the top of the page has scrolled away. */
export function FloatingBack() {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const stage = document.getElementById("stage");
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) =>
      setIsShown(!entry.isIntersecting),
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={!isShown}
      className={cn("redesign-pill floating-back", !isShown && "floating-back-hidden")}
    >
      <BackLink />
      <a href="#stage" aria-label="To the top">
        <span aria-hidden="true">↑</span>
      </a>
    </div>
  );
}
