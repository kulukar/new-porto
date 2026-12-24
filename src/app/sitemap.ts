import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { redesigns } from "@/data/redesigns";
import { siteConfig } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;

  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/work`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((project) => ({
      url: `${base}/work/${project.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    ...redesigns.map(({ href }) => ({
      url: `${base}${href}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
