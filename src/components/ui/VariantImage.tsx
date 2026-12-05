"use client";

import Image, { type ImageProps } from "next/image";
import type {
  PlaceholderImageSet,
  ResponsiveImageSet,
} from "@/domain/portfolio";
import {
  responsiveImageLoader,
  responsiveImageSrc,
} from "@/lib/responsiveImage";

type VariantImageProps = Omit<
  ImageProps,
  "src" | "loader" | "placeholder" | "blurDataURL"
> & {
  set: ResponsiveImageSet | PlaceholderImageSet;
};

export function VariantImage({ set, alt, ...props }: VariantImageProps) {
  const placeholder =
    "placeholder" in set
      ? { placeholder: "blur" as const, blurDataURL: set.placeholder }
      : {};

  return (
    <Image
      src={responsiveImageSrc(set)}
      loader={responsiveImageLoader(set)}
      alt={alt}
      {...placeholder}
      {...props}
    />
  );
}
