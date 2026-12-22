import type { CSSProperties } from "react";
import { VariantImage } from "@/components/ui/VariantImage";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import type { CaseStudyPicture } from "@/domain/portfolio";
import { cn } from "@/lib/cn";

/** Smaller cuts are already shown at full size, so there is nothing to zoom. */
const MIN_ZOOM_WIDTH = 1000;

interface PictureProps {
  picture: CaseStudyPicture;
  sizes?: string;
  className?: string;
}

export function Picture({
  picture,
  sizes = "(max-width: 1023px) 92vw, 50vw",
  className,
}: PictureProps) {
  const { image, width, height, alt, kind, caption } = picture;
  const imageClass = cn(
    "block h-auto w-full",
    kind === "window"
      ? "work-shot-window rounded-md md:rounded-lg"
      : "work-shot-phones",
  );

  return (
    <figure
      className={cn("case-picture", className)}
      style={{ "--w": width, "--h": height } as CSSProperties}
    >
      {width >= MIN_ZOOM_WIDTH ? (
        <ZoomableImage
          images={[
            {
              src: `${image.path}-${image.widths.at(-1)}.webp`,
              alt,
              title: caption ?? alt,
              width,
              height,
            },
          ]}
          sizes={sizes}
          className={imageClass}
        />
      ) : (
        <VariantImage
          set={image}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          className={imageClass}
        />
      )}
      {caption && (
        <figcaption className="case-caption font-hand text-xl leading-tight">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
