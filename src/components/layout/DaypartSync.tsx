"use client";

import { useLayoutEffect } from "react";
import { syncDaypart } from "@/lib/daypart";

const CHECK_INTERVAL_MS = 60_000;

/** Keeps day and night right after client navigation and as the clock moves. */
export function DaypartSync() {
  useLayoutEffect(() => {
    syncDaypart();
    const timer = window.setInterval(syncDaypart, CHECK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  return null;
}
