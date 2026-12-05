import Image from "next/image";
import Link from "next/link";
import type { SiteBrand } from "@/domain/navigation";
import { cn } from "@/lib/cn";

interface BrandLogoProps {
  brand: SiteBrand;
  tone?: "light" | "dark";
}

export function BrandLogo({ brand, tone = "light" }: BrandLogoProps) {
  const isDark = tone === "dark";
  const subtitle = brand.subtitle ?? "";
  const splitIndex = subtitle.indexOf(" (");
  const primarySubtitle =
    splitIndex > -1 ? subtitle.slice(0, splitIndex) : subtitle;
  const secondarySubtitle = splitIndex > -1 ? subtitle.slice(splitIndex) : "";

  return (
    <Link
      href="/"
      className={cn(
        "inline-flex min-w-0 items-center gap-3 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-4",
        isDark
          ? "focus-visible:outline-brand-600"
          : "focus-visible:outline-ink-950 [text-shadow:0_1px_12px_rgb(255_255_255/70%)]",
      )}
      aria-label={`${brand.name} Home`}
    >
      <Image
        src={isDark ? brand.logoSrc : brand.inkLogoSrc}
        alt={brand.logoAlt}
        width={36}
        height={36}
        loading="eager"
        className="h-9 w-9 shrink-0 rounded-[6px] object-cover"
      />
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            "truncate text-sm font-semibold leading-tight tracking-tight",
            isDark ? "text-surface-0" : "text-ink-950",
          )}
        >
          {brand.name}
        </span>
        {subtitle && (
          <span
            className={cn(
              "truncate text-xs font-normal leading-tight",
              isDark ? "text-surface-0/65" : "text-ink-700",
            )}
          >
            <span>{primarySubtitle}</span>
            {secondarySubtitle && (
              <span className="hidden sm:inline">{secondarySubtitle}</span>
            )}
          </span>
        )}
      </span>
    </Link>
  );
}
