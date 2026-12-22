import type { ReactNode } from "react";
import { VariantImage } from "@/components/ui/VariantImage";
import type { ProjectShot } from "@/domain/portfolio";
import {
  GAP,
  type Line,
  PEGS,
  PHONE_LINE,
  WIDE_LINE,
  getColumn,
  ropeSlope,
  ropeY,
} from "@/features/work/line";
import { cn } from "@/lib/cn";

/** Neighboring stretches of rope overlap a little, so no seam shows. */
const OVERLAP = 0.2;
/** How far the rope runs on past the first and last screen. */
const OVERHANG = 100;

export const LINE_HEADING =
  "font-hand text-[2rem] leading-none text-(--work-text) md:text-[2.75rem]";
export const SHEET_TITLE =
  "font-hand leading-none text-(--work-text) md:text-[1.625rem] lg:text-[2rem]";
/** The link covers the whole sheet it is in. */
export const SHEET_LINK =
  "decoration-2 underline-offset-4 after:absolute after:inset-0 after:z-10 after:content-[''] hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--work-text)";

export function RopeStrokes({ d }: { d: string }) {
  return (
    <>
      <path d={d} stroke="#6b4c2c" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      <path d={d} stroke="#d9b98a" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </>
  );
}

function RopeStretch({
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
  const rise = ropeSlope(0, line) * OVERHANG;
  const bend = ropeY(from, line) + (ropeSlope(from, line) * (to - from)) / 2;
  const path = [
    isFirst
      ? `M${point(-OVERHANG, -rise)} L${point(0, 0)}`
      : `M${point(from, ropeY(from, line))}`,
    `Q${point((from + to) / 2, bend)} ${point(to, ropeY(to, line))}`,
    isLast ? `L${point(100 + OVERHANG, -rise)}` : "",
  ].join(" ");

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
      <RopeStrokes d={path} />
    </svg>
  );
}

/** Each sheet draws the stretch of rope above it, up to half the gap. */
export function StillRope({
  index,
  className,
}: {
  index: number;
  className?: string;
}) {
  return (
    <div className={className}>
      <RopeStretch index={index} line={PHONE_LINE} className="md:hidden" />
      <RopeStretch index={index} line={WIDE_LINE} className="hidden md:block" />
    </div>
  );
}

export function Pegs({ kind }: { kind: ProjectShot["kind"] }) {
  return PEGS[kind].map((peg) => (
    <span
      key={peg}
      aria-hidden="true"
      className="line-peg"
      style={{ left: `${peg * 100}%` }}
    />
  ));
}

export function HungShot({
  shot,
  loading,
  sizes,
}: {
  shot: ProjectShot;
  loading: "eager" | "lazy";
  sizes: string;
}) {
  return (
    <>
      <Pegs kind={shot.kind} />
      <VariantImage
        set={shot.image}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        loading={loading}
        sizes={sizes}
        draggable={false}
        className={cn(
          "h-auto w-full",
          shot.kind === "window"
            ? "work-shot-window rounded-sm md:rounded-md"
            : "work-shot-phones",
        )}
      />
    </>
  );
}

/**
 * Words over the painting, with a soft patch behind them. Nothing here is
 * positioned, so a link inside can cover the whole sheet.
 */
export function LineWords({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid *:[grid-area:1/1]", className)}>
      <span aria-hidden="true" className="line-halo" />
      {/* Above the shadow of the screen. */}
      <div className="z-1">{children}</div>
    </div>
  );
}
