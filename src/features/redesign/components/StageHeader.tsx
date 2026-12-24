import Link from "next/link";
import type { RedesignPageContent } from "@/domain/portfolio";
import { DemoButton } from "@/features/redesign/components/DemoButton";

export const STAGE_LINK =
  "-my-2 cursor-pointer py-2 text-base font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current md:text-[1.0625rem]";

export function StageHeader({ redesign }: { redesign: RedesignPageContent }) {
  const { title, project, demo, frameGroups } = redesign;
  const count = frameGroups.reduce((sum, { frames }) => sum + frames.length, 0);

  /* First thing on phones, first of the links on wide screens. */
  const back = (className: string) => (
    <Link href={project.href} className={`${STAGE_LINK} ${className}`}>
      <span aria-hidden="true">←</span> Back to {project.title}
    </Link>
  );

  return (
    <header className="relative z-10 flex flex-wrap items-start justify-between gap-x-10 gap-y-4 px-5 pt-6 sm:px-8 lg:px-[5vw] lg:pt-11">
      <div>
        {back("inline-block lg:hidden")}
        <h1 className="max-lg:mt-4 font-hand text-[clamp(2.25rem,4vw,3.625rem)] leading-none">{title}</h1>
        <p className="mt-2 text-base text-balance opacity-75">
          My redesign of {project.title}, with sample data
        </p>
      </div>
      <div className="flex flex-wrap gap-x-7 gap-y-3 lg:pt-2">
        {back("max-lg:hidden")}
        <DemoButton demo={demo} className={STAGE_LINK}>
          Open the full dashboard
        </DemoButton>
        {count > 0 && (
          <a href="#screens" className={STAGE_LINK}>
            All {count} screens <span aria-hidden="true">↓</span>
          </a>
        )}
      </div>
    </header>
  );
}
