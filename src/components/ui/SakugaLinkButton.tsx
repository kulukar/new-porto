"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { SakugaButton } from "@/components/ui/SakugaButton";

interface SakugaLinkButtonProps {
  href: string;
  external?: boolean;
  variant?: "primary" | "secondary";
  className?: string;
  children: ReactNode;
}

export function SakugaLinkButton({
  href,
  external = false,
  variant = "primary",
  className,
  children,
}: SakugaLinkButtonProps) {
  const router = useRouter();

  return (
    <SakugaButton
      variant={variant}
      className={className}
      onClick={(el) => {
        if (external) {
          window.open(href, "_blank", "noopener,noreferrer");
          el?.done?.();
          return;
        }
        router.push(href);
      }}
    >
      {children}
    </SakugaButton>
  );
}
