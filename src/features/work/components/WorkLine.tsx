import Link from "next/link";
import type { CSSProperties } from "react";
import { VariantImage } from "@/components/ui/VariantImage";
import type { ProjectShot, ProjectSlot } from "@/domain/portfolio";
import { cn } from "@/lib/cn";

/** Lengths are in percent of the line's width, so in cqw on the page. */
interface Line {
  columns: number;
  sag: number;
}

const PHONE_LINE: Line = { columns: 2, sag: 3 };
const WIDE_LINE: Line = { columns: 3, sag: 2 };
const GAP = 5;
/** Neighboring stretches of rope overlap a little, so no seam shows. */
const OVERLAP = 0.2;
/** How far the rope runs on past the first and last screen. */
const OVERHANG = 100;

/** The widest screen fills its column, the others get the same height. */
const WIDEST_RATIO = 1738 / 1013;

/** Where the pegs sit, as a share of the screen's width. */
const PEGS: Record<ProjectShot["kind"], readonly number[]> = {
  window: [0.13, 0.87],
  phones: [0.162, 0.5, 0.838],
};

const ropeY = (x: number, { sag }: Line) => (4 * sag * x * (100 - x)) / 10_000;
const ropeSlope = (x: number, { sag }: Line) => (4 * sag * (100 - 2 * x)) / 10_000;

function getColumn(index: number, { columns }: Line) {
  const column = index % columns;
  const width = (100 - GAP * (columns - 1)) / columns;
  return { column, width, left: column * (width + GAP) };
}

const getShare = (shot: ProjectShot) =>
  Math.min(1, shot.width / shot.height / WIDEST_RATIO);

/** The drop and tilt that put both outer pegs on the rope. */
function hang(index: number, shot: ProjectShot, line: Line) {
  const { left, width } = getColumn(index, line);
  const pegs = PEGS[shot.kind];
  const pegX = (peg: number) =>
    left + width / 2 + (peg - 0.5) * width * getShare(shot);
  const x1 = pegX(pegs[0]);
  const x2 = pegX(pegs[pegs.length - 1]);
  const y1 = ropeY(x1, line);
  const y2 = ropeY(x2, line);
  const tilt = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return { drop: ((y1 + y2) / 2).toFixed(3), tilt: tilt.toFixed(3) };
}

/** Each project draws the stretch of rope above it, up to half the gap. */
function Rope({
  index,
  line,
  className,
}: {
  index: number;
  line: Line;
  className: string;
}) {
  const { column, left, width } = getColumn(index, line);
  const isFirst = column === 0;
  const isLast = column === line.columns - 1;
  const from = isFirst ? 0 : left - GAP / 2 - OVERLAP;
  const to = isLast ? 100 : left + width + GAP / 2 + OVERLAP;
  const point = (x: number, y: number) =>
    `${(x - left).toFixed(3)} ${y.toFixed(3)}`;
  const end = ropeSlope(0, line) * OVERHANG;
  const middle = (from + to) / 2;
  const path = [
    isFirst
      ? `M${point(-OVERHANG, -end)} L${point(0, 0)}`
      : `M${point(from, ropeY(from, line))}`,
    `Q${point(middle, ropeY(from, line) + (ropeSlope(from, line) * (to - from)) / 2)} ${point(to, ropeY(to, line))}`,
    isLast && `L${point(100 + OVERHANG, -end)}`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width.toFixed(3)} ${line.sag}`}
      fill="none"
      className={cn(
        "line-rope pointer-events-none absolute inset-x-0 top-0 w-full overflow-visible",
        className,
      )}
    >
      <path
        d={path}
        stroke="#6b4c2c"
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={path}
        stroke="#d9b98a"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** "Nov 2025 – Jan 2026" becomes "2025–2026". */
function getYears(period = "") {
  return [...new Set(period.match(/\d{4}/g))].join("–");
}

function HangingProject({
  project,
  index,
}: {
  project: ProjectSlot;
  index: number;
}) {
  const { lineShot: shot } = project;
  const phone = hang(index, shot, PHONE_LINE);
  const wide = hang(index, shot, WIDE_LINE);
  const years = getYears(project.period);

  return (
    <li
      className="line-item relative"
      style={
        {
          "--drop-2": phone.drop,
          "--tilt-2": phone.tilt,
          "--drop-3": wide.drop,
          "--tilt-3": wide.tilt,
        } as CSSProperties
      }
    >
      <Rope index={index} line={PHONE_LINE} className="md:hidden" />
      <Rope index={index} line={WIDE_LINE} className="hidden md:block" />

      <div className="mx-auto" style={{ width: `${getShare(shot) * 100}%` }}>
        <div className="line-shot relative">
          <div className="line-swing relative">
            {PEGS[shot.kind].map((peg) => (
              <span
                key={peg}
                aria-hidden="true"
                className="line-peg"
                style={{ left: `${peg * 100}%` }}
              />
            ))}
            <VariantImage
              set={shot.image}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              loading={index < 3 ? "eager" : "lazy"}
              sizes="(max-width: 767px) 45vw, 30vw"
              className={cn(
                "h-auto w-full",
                shot.kind === "window"
                  ? "work-shot-window rounded-sm md:rounded-md"
                  : "work-shot-phones",
              )}
            />
          </div>
        </div>

        {/* Nothing here is positioned, so the link can cover the whole item. */}
        <div className="mt-4 grid *:[grid-area:1/1] md:mt-7">
          <span aria-hidden="true" className="line-halo" />
          {/* Above the shadow of the screen. */}
          <div className="z-1">
            <h2 className="font-hand text-[1.375rem] leading-none text-(--work-text) md:text-[1.625rem] lg:text-[2rem]">
              <Link
                href={`/work/${project.slug}`}
                prefetch
                className="decoration-2 underline-offset-4 after:absolute after:inset-0 after:z-10 after:content-[''] hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--work-text)"
              >
                {project.title}
              </Link>
            </h2>
            <p className="mt-2 hidden text-base leading-snug text-pretty text-(--work-text) md:block">
              {project.summary}
            </p>
            <p className="mt-1.5 text-sm font-medium text-(--work-muted) md:mt-2.5">
              {project.contribution}
              {years && <span className="hidden md:inline"> · {years}</span>}
            </p>
          </div>
        </div>
      </div>
    </li>
  );
}

export function WorkLine({ projects }: { projects: readonly ProjectSlot[] }) {
  return (
    <div className="@container mt-14 md:mt-16">
      <ul
        className="grid grid-cols-2 gap-y-12 md:grid-cols-3 md:gap-y-16"
        style={{ columnGap: `${GAP}cqw` }}
      >
        {projects.map((project, index) => (
          <HangingProject key={project.slug} project={project} index={index} />
        ))}
      </ul>
    </div>
  );
}
