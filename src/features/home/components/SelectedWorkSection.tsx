import Link from "next/link";
import { MotionFade } from "@/components/motion/MotionFade";
import { Container } from "@/components/ui/Container";
import { VariantImage } from "@/components/ui/VariantImage";
import type {
  FeaturedProject,
  ProjectSlot,
  SelectedWorkContent,
} from "@/domain/portfolio";
import { cn } from "@/lib/cn";

interface SelectedWorkSectionProps {
  content: SelectedWorkContent;
}

interface WorkCardProps {
  featured: FeaturedProject;
  project: ProjectSlot;
  /** The first project gets a wide card with the text beside the image. */
  lead?: boolean;
}

function WorkCard({ featured, project, lead = false }: WorkCardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl bg-(--work-card) shadow-[0_18px_48px_rgb(17_24_52/14%)]",
        lead && "lg:grid lg:grid-cols-[1.62fr_1fr] lg:items-center",
      )}
    >
      <div className="overflow-hidden">
        <VariantImage
          set={featured.cover}
          alt={featured.coverAlt}
          width={featured.coverWidth}
          height={featured.coverHeight}
          sizes={
            lead
              ? "(max-width: 1024px) 92vw, 780px"
              : "(max-width: 768px) 92vw, 620px"
          }
          className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col p-5 sm:p-7",
          lead && "lg:p-9 xl:p-10",
        )}
      >
        <h3
          className={cn(
            "text-2xl leading-tight font-semibold tracking-[-0.015em] text-(--work-text)",
            lead && "lg:text-[2rem]",
          )}
        >
          {project.title}
        </h3>
        <p className="mt-1.5 flex flex-wrap gap-x-5 text-sm leading-normal text-(--work-muted)">
          <span>{project.caseStudy?.role}</span>
          <span>{project.period}</span>
        </p>

        <p className="mt-5 text-base leading-[1.6] text-(--work-text)">
          {featured.problem}
        </p>
        <p className="mt-3 text-base leading-[1.6] text-(--work-muted)">
          {featured.response}
        </p>

        <Link
          href={`/work/${project.slug}`}
          prefetch
          aria-label={`View case study: ${project.title}`}
          className={cn(
            "mt-auto inline-flex min-h-11 items-end gap-2 self-start pt-5 text-base font-medium text-(--work-link) after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-(--work-link)",
            lead && "lg:mt-0",
          )}
        >
          <span className="underline-offset-4 group-hover:underline">
            View case study
          </span>
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
          >
            →
          </span>
        </Link>
      </div>
    </article>
  );
}

export function SelectedWorkSection({ content }: SelectedWorkSectionProps) {
  const cards = content.featured.flatMap((featured) => {
    const project = content.projects.find(({ slug }) => slug === featured.slug);
    return project ? [{ featured, project }] : [];
  });

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative isolate overflow-clip bg-(--work-top)"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <VariantImage
          set={content.painting}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[50%_12%]"
        />
        <div className="work-tint absolute inset-0" />
        <div className="work-wash absolute inset-0" />
      </div>

      <Container className="pt-14 pb-32 sm:pt-20 sm:pb-40 lg:pt-24 lg:pb-52">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2
            id="work-heading"
            className="font-hand text-[clamp(2.75rem,5.5vw,4.75rem)] leading-none text-(--work-heading)"
          >
            {content.heading}
          </h2>
          <Link
            href="/work"
            className="group inline-flex min-h-11 items-center gap-2 text-base font-medium text-(--work-heading) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--work-link)"
          >
            <span>All {content.projects.length} projects</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
        </div>

        <ul className="mt-8 grid gap-6 sm:mt-10 md:grid-cols-2 lg:gap-8">
          {cards.map(({ featured, project }, index) => (
            <li
              key={project.slug}
              className={cn(index === 0 && "md:col-span-2")}
            >
              <MotionFade inView className="h-full">
                <WorkCard
                  featured={featured}
                  project={project}
                  lead={index === 0}
                />
              </MotionFade>
            </li>
          ))}
        </ul>
      </Container>

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 140"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -bottom-px h-16 w-full text-charcoal-950 sm:h-24 lg:h-32"
      >
        <path
          fill="currentColor"
          d="M0 96C150 62 300 58 470 82S800 128 980 92 1290 20 1440 34V140H0Z"
        />
      </svg>
    </section>
  );
}
