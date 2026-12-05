import type { Metadata } from "next";
import { siteConfig } from "@/data/site";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  useSiteImage?: boolean;
}

const siteImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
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
