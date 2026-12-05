"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import type { SakugaButtonElement } from "@/types/sakuga-vfx";

interface SakugaButtonProps {
  children: ReactNode;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  className?: string;
  onClick?: (element: SakugaButtonElement | null) => void;
}

export function SakugaButton({
  children,
  variant = "primary",
  disabled = false,
  className,
  onClick,
}: SakugaButtonProps) {
  const ref = useRef<SakugaButtonElement | null>(null);

  return (
    <sakuga-button
      ref={ref}
      variant={variant === "secondary" ? "secondary" : undefined}
      disabled={disabled || undefined}
      className={className}
      onClick={() => {
        if (!disabled && onClick) {
          onClick(ref.current);
        }
      }}
    >
      {children}
    </sakuga-button>
  );
}
