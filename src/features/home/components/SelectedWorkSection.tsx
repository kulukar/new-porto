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
  const { panel, shot } = featured;

  return (
    <article
      className={cn(
        "work-card group relative flex h-full flex-col rounded-2xl p-3 sm:p-4",
        lead && "lg:grid lg:grid-cols-[1.7fr_1fr]",
      )}
    >
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-lg",
          lead ? "aspect-[4/3] sm:aspect-[3/2]" : "aspect-[4/3]",
        )}
      >
        <VariantImage
          set={panel}
          alt=""
          fill
          sizes={
            lead
              ? "(max-width: 1024px) 92vw, 780px"
              : "(max-width: 768px) 92vw, 600px"
          }
          className="work-panel object-cover"
        />
        <VariantImage
          set={shot.image}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          sizes={
            lead
              ? "(max-width: 1024px) 76vw, 600px"
              : "(max-width: 768px) 80vw, 530px"
          }
          className={cn(
            "work-shot relative h-auto",
            shot.kind === "window"
              ? "work-shot-window rounded-md sm:rounded-lg"
              : "work-shot-phones",
            lead ? "w-[82%] sm:w-[76%]" : "w-[86%]",
          )}
        />
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col px-2 pt-5 pb-2 sm:px-3 sm:pt-6",
          lead && "lg:justify-center lg:py-6 lg:pr-6 lg:pl-9",
        )}
      >
        <h3
          className={cn(
            "font-hand text-[2rem] leading-none text-(--work-text) sm:text-4xl",
            lead && "lg:text-[3.25rem]",
          )}
        >
          <Link
            href={`/work/${project.slug}`}
            prefetch
            className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-(--work-text)"
          >
            {project.title}
          </Link>
        </h3>
        <p
          className={cn(
            "mt-3 max-w-[46ch] text-[1.0625rem] leading-[1.5] text-pretty text-(--work-text)",
            lead && "lg:mt-5 lg:text-xl",
          )}
        >
          {featured.summary}
        </p>
        <div
          className={cn(
            "mt-auto flex items-end justify-between gap-4 pt-5 text-sm leading-normal text-(--work-muted)",
            lead && "lg:mt-0 lg:pt-7",
          )}
        >
          <p className="flex flex-wrap gap-x-5">
            <span>{project.caseStudy?.role}</span>
            <span>{project.period}</span>
          </p>
          <span
            aria-hidden="true"
            className="text-xl leading-none text-(--work-text) transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transition-none"
          >
            →
          </span>
        </div>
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
            className="group inline-flex min-h-11 items-center gap-2 text-base font-medium text-(--work-heading) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--work-heading)"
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
