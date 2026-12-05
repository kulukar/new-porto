import type { ImageLoader } from "next/image";
import type { ResponsiveImageSet } from "@/domain/portfolio";

function pickWidth({ widths }: ResponsiveImageSet, target: number) {
  const sorted = [...widths].sort((a, b) => a - b);
  return sorted.find((width) => width >= target) ?? sorted[sorted.length - 1];
}

export function responsiveImageSrc(set: ResponsiveImageSet, width?: number) {
  return `${set.path}-${pickWidth(set, width ?? Number.POSITIVE_INFINITY)}.webp`;
}

export function responsiveImageLoader(set: ResponsiveImageSet): ImageLoader {
  return ({ width }) => responsiveImageSrc(set, width);
}
