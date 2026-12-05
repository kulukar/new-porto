"use client";

import Script from "next/script";
import { useCallback } from "react";

interface SakugaFXGlobal {
  P?: {
    fill: string;
    shade: string;
    line: string;
    accent: string;
    ink: string;
    sfx: [string, string];
  };
}

function applyS4ZPalette() {
  const win = window as Window & { SakugaFX?: SakugaFXGlobal };
  if (!win.SakugaFX?.P) return;

  win.SakugaFX.P.fill = "#ffffff";
  win.SakugaFX.P.shade = "#e9ecff";
  win.SakugaFX.P.line = "#1425e7";
  win.SakugaFX.P.accent = "#1425e7";
  win.SakugaFX.P.ink = "#111318";
  win.SakugaFX.P.sfx = ["#1425e7", "#ffffff"];
}

export function SakugaScripts() {
  const handleLoad = useCallback(() => {
    applyS4ZPalette();
  }, []);

  return (
    <>
      <Script
        src="/sakuga-vfx/button.js"
        strategy="afterInteractive"
        onLoad={handleLoad}
      />
      <Script
        src="/sakuga-vfx/tabs.js"
        strategy="afterInteractive"
        onLoad={handleLoad}
      />
      <Script
        src="/sakuga-vfx/tooltip.js"
        strategy="afterInteractive"
        onLoad={handleLoad}
      />
      <Script
        src="/sakuga-vfx/toast.js"
        strategy="afterInteractive"
        onLoad={handleLoad}
      />
    </>
  );
}
