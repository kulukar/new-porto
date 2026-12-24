import Link from "next/link";
import type { ReactNode } from "react";
import { MotionFade } from "@/components/motion/MotionFade";
import { VariantImage } from "@/components/ui/VariantImage";
import type {
  CaseStudy,
  CaseStudyDecision,
  CaseStudyRedesign,
  ProjectSlot,
} from "@/domain/portfolio";
import { getDecisionId } from "@/features/case-study/bridge";
import { Picture } from "@/features/case-study/components/CaseStudyPicture";
import { FlowDiagram } from "@/features/case-study/components/FlowDiagram";
import { cn } from "@/lib/cn";

const HEADING =
  "font-hand text-[clamp(2.125rem,3.6vw,3.25rem)] leading-none text-balance";
const BODY = "text-lg leading-relaxed text-pretty";

/** Text on the painting, with a soft patch behind it so it stays readable. */
function Words({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid *:[grid-area:1/1]", className)}>
      <span aria-hidden="true" className="line-halo" />
      <div>{children}</div>
    </div>
  );
}

type OutcomeLink = NonNullable<NonNullable<CaseStudy["outcome"]>["link"]>;

function LiveLink({ link }: { link: OutcomeLink }) {
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className="-my-3 inline-block py-3 font-medium whitespace-nowrap underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--work-text)"
    >
      {link.label} <span aria-hidden="true">↗</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function Facts({ project, caseStudy }: { project: ProjectSlot; caseStudy: CaseStudy }) {
  const { outcome } = caseStudy;
  const facts = [
    { label: "Where it ended up", value: outcome?.short, link: outcome?.link, isWide: true },
    { label: "My part", value: caseStudy.role },
    { label: "Client", value: project.client },
    { label: "Timeline", value: project.period },
    { label: "Platform", value: caseStudy.platform },
  ].filter(({ value }) => value);

  return (
    <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-base leading-snug">
      {facts.map(({ label, value, link, isWide }) => (
        <div key={label} className={cn(isWide && "col-span-2")}>
          <dt className="text-sm text-(--work-muted)">{label}</dt>
          <dd className="font-medium">
            {value}
            {link && (
              <>
                {" "}
                <LiveLink link={link} />
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CaseStudyHeader({
  project,
  caseStudy,
}: {
  project: ProjectSlot;
  caseStudy: CaseStudy;
}) {
  const { shot, screenNote } = caseStudy;

  return (
    <header className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
      <Words>
        <Link
          href="/work"
          className="inline-flex min-h-11 items-center gap-2 text-base font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--work-text)"
        >
          <span aria-hidden="true">←</span> All work
        </Link>
        <h1 className="mt-1 font-hand text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.95] text-balance">
          {project.title}
        </h1>
        <p className="mt-4 text-lg leading-normal text-pretty md:text-xl md:leading-normal">
          {project.summary}
        </p>
        <Facts project={project} caseStudy={caseStudy} />
      </Words>

      <MotionFade>
        <figure className="case-shot">
          <VariantImage
            set={shot.image}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            preload
            sizes="(max-width: 1023px) 92vw, 56vw"
            className={cn(
              "h-auto w-full",
              shot.kind === "window"
                ? "work-shot-window rounded-md md:rounded-lg"
                : "work-shot-phones",
            )}
          />
          {screenNote && (
            <figcaption className="case-caption font-hand text-xl leading-tight">
              {screenNote}
            </figcaption>
          )}
        </figure>
      </MotionFade>
    </header>
  );
}

export function CaseStudyProblem({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <section aria-labelledby="problem" className="case-stop">
      <Words className="max-w-[60ch]">
        <h2 id="problem" className={HEADING}>
          {caseStudy.problem}
        </h2>
        <div className={cn("mt-5 space-y-4", BODY)}>
          {caseStudy.context.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {caseStudy.userGoal && (
            <p>
              <strong className="font-semibold">The goal for the people using it:</strong>{" "}
              {caseStudy.userGoal}
            </p>
          )}
        </div>
      </Words>
    </section>
  );
}

export function CaseStudyDecisionStop({
  decision: { title, body, pictures = [], flows },
  index,
}: {
  decision: CaseStudyDecision;
  index: number;
}) {
  const id = getDecisionId(index);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-stop=""
      className="case-stop"
    >
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <Words>
          <h2 id={`${id}-title`} className={HEADING}>
            {title}
          </h2>
          <p className={cn("mt-4", BODY)}>{body}</p>
        </Words>

        {flows ? (
          <Words>
            <FlowDiagram flows={flows} />
          </Words>
        ) : (
          <div className="case-pictures" data-count={pictures.length}>
            {pictures.map((picture) => (
              <Picture key={picture.image.path} picture={picture} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Redesign({ redesign }: { redesign: CaseStudyRedesign }) {
  return (
    <section aria-labelledby="redesign" className="mt-28 md:mt-40">
      <Words className="max-w-[60ch]">
        <h2 id="redesign" className={HEADING}>
          {redesign.heading}
        </h2>
        <p className={cn("mt-4", BODY)}>{redesign.intro}</p>
        {redesign.demo && (
          <a
            href="#demo"
            className="nav-wood nav-wood-button mt-6 inline-flex min-h-13 items-center gap-2 px-6 pb-1 text-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--work-text)"
          >
            Try the demo <span aria-hidden="true">↓</span>
          </a>
        )}
      </Words>
      <div className="mt-8 grid items-start gap-8 md:grid-cols-2 lg:gap-12">
        <Picture picture={redesign.before} className="case-picture-free" />
        <Picture picture={redesign.after} className="case-picture-free" />
      </div>
      {redesign.points.map(({ title, body, picture }) => (
        <div
          key={title}
          className="mt-20 grid items-center gap-7 md:mt-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
        >
          <Words>
            <h3 className={HEADING}>{title}</h3>
            <p className={cn("mt-4", BODY)}>{body}</p>
          </Words>
          <Picture picture={picture} />
        </div>
      ))}
    </section>
  );
}

/** The far side of the bridge: what came out of it. */
export function CaseStudyArrival({ caseStudy }: { caseStudy: CaseStudy }) {
  const { outcome, scope = [], redesign } = caseStudy;

  return (
    <div className="case-stop">
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
        {outcome && (
          <section aria-labelledby="outcome">
            <Words>
              <h2 id="outcome" className={HEADING}>
                Where it ended up
              </h2>
              <p className="mt-4 text-xl leading-relaxed text-pretty">{outcome.body}</p>
              {outcome.link && (
                <p className="mt-4 text-lg">
                  <LiveLink link={outcome.link} />
                </p>
              )}
            </Words>
          </section>
        )}
        <section aria-labelledby="scope" className={cn(!outcome && "lg:col-span-2")}>
          <Words className={cn(!outcome && "max-w-4xl")}>
            <h2 id="scope" className={HEADING}>
              What I designed
            </h2>
            <ul
              className={cn(
                "mt-4 grid gap-x-12 gap-y-2.5 text-lg leading-snug",
                !outcome && "md:grid-cols-2",
              )}
            >
              {scope.map((item) => (
                <li key={item} className="case-peg text-pretty">
                  {item}
                </li>
              ))}
            </ul>
          </Words>
        </section>
      </div>
      {redesign && <Redesign redesign={redesign} />}
    </div>
  );
}
