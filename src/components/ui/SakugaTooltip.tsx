"use client";

import type { ReactNode } from "react";

interface SakugaTooltipProps {
  text: string;
  label?: string;
  children?: ReactNode;
  className?: string;
}

export function SakugaTooltip({
  text,
  label = "More information",
  children,
  className,
}: SakugaTooltipProps) {
  return (
    <sakuga-tooltip text={text} label={label} className={className}>
      {children}
    </sakuga-tooltip>
  );
}
