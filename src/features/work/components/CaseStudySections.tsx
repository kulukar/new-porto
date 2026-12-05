import type { ReactNode } from "react";
import { MotionFade } from "@/components/motion/MotionFade";
import { Container } from "@/components/ui/Container";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import type {
  CaseStudy,
  CaseStudyScreen,
  CaseStudyVisualSystem,
  ProjectSlot,
} from "@/domain/portfolio";

const sectionLabelClass =
  "text-sm font-medium tracking-[0.06em] uppercase text-white/60";

const paragraphClass =
  "max-w-[62ch] text-base leading-[1.7] text-surface-0/80 sm:text-lg";

interface CaseStudySectionProps {
  label: string;
  children: ReactNode;
}

export function CaseStudySection({ label, children }: CaseStudySectionProps) {
  return (
    <MotionFade inView className="mt-16 sm:mt-20">
      <Container className="max-w-5xl">
        <section className="grid gap-6 border-t border-white/10 pt-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
          <h2 className={sectionLabelClass}>{label}</h2>
          <div>{children}</div>
        </section>
      </Container>
    </MotionFade>
  );
}

interface CaseStudyOverviewProps {
  project: ProjectSlot;
}

export function CaseStudyOverview({ project }: CaseStudyOverviewProps) {
  const items = [
    { label: "Role", value: project.caseStudy?.role },
    { label: "Client", value: project.client },
    { label: "Timeline", value: project.period },
    { label: "Platform", value: project.caseStudy?.platform },
  ].filter((item): item is { label: string; value: string } =>
    Boolean(item.value),
  );

  if (items.length === 0) return null;

  return (
    <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/10 pt-6 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-xs font-medium tracking-[0.06em] uppercase text-white/50">
            {item.label}
          </dt>
          <dd className="mt-1.5 text-sm leading-snug text-surface-0/90 sm:text-base">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CaseStudyContext({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <CaseStudySection label="Context">
      <div className="space-y-5">
        {caseStudy.context.map((paragraph) => (
          <p key={paragraph} className={paragraphClass}>
            {paragraph}
          </p>
        ))}
      </div>

      {caseStudy.userGoal && (
        <figure className="mt-8 max-w-[62ch] border-l-2 border-brand-600 pl-5">
          <figcaption className="text-xs font-medium tracking-[0.06em] uppercase text-white/50">
            User goal
          </figcaption>
          <blockquote className="mt-2 text-lg leading-[1.5] text-surface-0 sm:text-xl">
            {caseStudy.userGoal}
          </blockquote>
        </figure>
      )}
    </CaseStudySection>
  );
}

export function CaseStudyScope({ scope }: { scope: readonly string[] }) {
  return (
    <CaseStudySection label="What I designed">
      <ul className="grid max-w-[62ch] gap-3">
        {scope.map((item) => (
          <li
            key={item}
            className="flex gap-3 text-base leading-[1.6] text-surface-0/80"
          >
            <span
              aria-hidden="true"
              className="mt-[0.7em] h-px w-3 shrink-0 bg-white/40"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </CaseStudySection>
  );
}

export function CaseStudyDecisions({
  decisions,
}: {
  decisions: CaseStudy["decisions"];
}) {
  return (
    <CaseStudySection label="Key decisions">
      <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
        {decisions.map((decision, index) => (
          <li key={decision.title}>
            <span className="font-mono text-xs text-white/55 tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-2 text-lg font-semibold leading-snug text-surface-0 sm:text-xl">
              {decision.title}
            </h3>
            <p className="mt-2 text-base leading-[1.65] text-surface-0/75">
              {decision.body}
            </p>
          </li>
        ))}
      </ol>
    </CaseStudySection>
  );
}

export function CaseStudyOutcome({
  outcome,
}: {
  outcome: NonNullable<CaseStudy["outcome"]>;
}) {
  return (
    <CaseStudySection label="Outcome">
      {outcome.metrics && outcome.metrics.length > 0 && (
        <dl className="mb-8 grid grid-cols-2 gap-6 sm:grid-cols-3">
          {outcome.metrics.map((metric) => (
            <div key={metric.label}>
              <dt className="sr-only">{metric.label}</dt>
              <dd>
                <span className="block text-4xl font-semibold text-surface-0 tabular-nums sm:text-5xl">
                  {metric.value}
                </span>
                <span className="mt-1 block text-sm text-white/60">
                  {metric.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="space-y-5">
        {outcome.body.map((paragraph) => (
          <p key={paragraph} className={paragraphClass}>
            {paragraph}
          </p>
        ))}
      </div>
    </CaseStudySection>
  );
}

export function CaseStudyReflection({ reflection }: { reflection: string }) {
  return (
    <CaseStudySection label="Looking back">
      <p className={paragraphClass}>{reflection}</p>
    </CaseStudySection>
  );
}

export function CaseStudyVisualSystemSection({
  visualSystem,
}: {
  visualSystem: CaseStudyVisualSystem;
}) {
  return (
    <CaseStudySection label="Visual system">
      {visualSystem.fonts.length > 0 && (
        <ul className="mb-10 grid gap-6 sm:grid-cols-2">
          {visualSystem.fonts.map((font) => (
            <li key={font.name}>
              <p className="text-2xl font-semibold text-surface-0 sm:text-3xl">
                {font.name}
              </p>
              <p className="mt-1 text-sm text-white/60">{font.usage}</p>
            </li>
          ))}
        </ul>
      )}

      <ul className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
        {visualSystem.colors.map((color) => (
          <li key={`${color.name}-${color.hex}`} className="flex gap-3">
            <span
              aria-hidden="true"
              className="h-10 w-10 shrink-0 rounded-md border border-white/15"
              style={{ backgroundColor: color.hex }}
            />
            <span className="min-w-0">
              <span className="block text-sm font-medium text-surface-0">
                {color.name}
              </span>
              <span className="block font-mono text-xs text-white/50 uppercase">
                {color.hex}
              </span>
              <span className="mt-1 block text-xs leading-snug text-white/60">
                {color.usage}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </CaseStudySection>
  );
}

export function CaseStudyScreens({
  screens,
}: {
  screens: readonly CaseStudyScreen[];
}) {
  const images = screens.map((screen) => ({
    src: screen.imageSrc,
    alt: screen.imageAlt,
    title: screen.title,
    width: 2880,
    height: 1800,
  }));

  return (
    <section className="mt-16 sm:mt-20">
      <Container className="max-w-5xl">
        <h2 className={`border-t border-white/10 pt-8 ${sectionLabelClass}`}>
          Interface Screens
        </h2>
      </Container>

      <div className="mt-6 flex flex-col gap-16 sm:mt-8 sm:gap-24">
        {screens.map((screen, index) => (
          <figure key={screen.imageSrc}>
            <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
              <ZoomableImage
                images={images}
                index={index}
                sizes="(max-width: 1440px) 96vw, 1440px"
                className="block h-auto w-full"
              />
            </div>
            <Container className="max-w-5xl">
              <figcaption className="mt-6 grid gap-3 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
                <span className="font-mono text-xs text-white/55 tabular-nums">
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {String(screens.length).padStart(2, "0")}
                </span>
                <span>
                  <span className="block text-lg font-semibold text-surface-0 sm:text-xl">
                    {screen.title}
                  </span>
                  <span className="mt-2 block max-w-[62ch] text-base leading-[1.65] text-surface-0/75">
                    {screen.body}
                  </span>
                </span>
              </figcaption>
            </Container>
          </figure>
        ))}
      </div>
    </section>
  );
}
