import { selectedWorkContent } from "@/data/work";
import type { ProjectSlot } from "@/domain/portfolio";

export const projects = selectedWorkContent.projects;

export function getProjectSlugParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export function getProjectBySlug(slug: string): ProjectSlot | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getProjectPosition(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return null;

  return {
    project: projects[index],
    index,
    total: projects.length,
    next: projects[(index + 1) % projects.length],
  };
}
