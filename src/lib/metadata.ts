import type { Metadata } from "next";
import { siteConfig } from "@/data/site";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  useSiteImage?: boolean;
}

const siteImage = {
  // Social apps cache previews by URL, so raise v whenever the image changes.
  url: "/opengraph-image?v=2",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: `${siteConfig.brand.name}, product designer`,
};

export function pageMetadata({
  title,
  description,
  path,
  useSiteImage = true,
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: siteConfig.brand.name,
      locale: "en_US",
      url: path,
      title,
      description,
      ...(useSiteImage && { images: [siteImage] }),
    },
  };
}
