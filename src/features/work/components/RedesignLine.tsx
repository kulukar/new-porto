import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { SelectedWorkContent } from "@/domain/portfolio";
import {
  HungShot,
  LINE_HEADING,
  LineWords,
  Pegs,
  SHEET_LINK,
  SHEET_TITLE,
  StillRope,
} from "@/features/work/components/LineParts";
import { SketchingCharacter } from "@/features/work/components/SketchingCharacter";
import { WireframeSheet } from "@/features/work/components/WireframeSheet";
import { GAP, PHONE_LINE, getHangStyle } from "@/features/work/line";
import { cn } from "@/lib/cn";

const SHEET = { width: 480, height: 320, kind: "window" } as const;

const TITLE = cn(SHEET_TITLE, "text-[1.375rem]");
const NOTE = "mt-1.5 text-sm font-medium text-(--work-muted) md:mt-2.5";

function HangingSheet({
  index,
  picture,
  companion,
  children,
}: {
  index: number;
  picture: ReactNode;
  /** Stands in front of the picture and stays upright. */
  companion?: ReactNode;
  children: ReactNode;
}) {
  return (
    <li
      className="line-item relative"
      style={getHangStyle(index, SHEET) as CSSProperties}
    >
      <StillRope index={index} />
      <div className="mx-auto w-(--share)">
        <div className={companion ? "relative z-2" : undefined}>
          <div className="line-shot relative">{picture}</div>
          {companion}
        </div>
        <LineWords className="mt-4 md:mt-7">{children}</LineWords>
      </div>
    </li>
  );
}

function SoonSheet({
  index,
  note,
  isBeingDrawn,
}: {
  index: number;
  note: string;
  isBeingDrawn: boolean;
}) {
  return (
    <HangingSheet
      index={index}
      picture={
        <>
          <Pegs kind="window" />
          <WireframeSheet stage={isBeingDrawn ? "first-lines" : "wireframe"} />
        </>
      }
      companion={
        isBeingDrawn && (
          <SketchingCharacter
            index={index}
            shot={SHEET}
            phone={{ left: 0.6, top: 0.107, width: 0.88 }}
            wide={{ left: 0.66, top: 0.233, width: 0.62 }}
          />
        )
      }
    >
      <h3 className={TITLE}>Soon</h3>
      <p className={cn(NOTE, isBeingDrawn && "max-md:max-w-[12ch]")}>{note}</p>
    </HangingSheet>
  );
}

export function RedesignLine({
  content: { heading, description, items, soon },
}: {
  content: SelectedWorkContent["redesigns"];
}) {
  const count = items.length + soon.length;

  return (
    <section aria-labelledby="redesigns" className="mt-16 md:mt-20">
      <LineWords className="w-fit">
        <h2 id="redesigns" className={LINE_HEADING}>
          {heading}
        </h2>
        <p className="mt-2 text-base text-(--work-text) md:text-lg">
          {description}
        </p>
      </LineWords>

      <div className="@container mt-10 md:mt-12">
        <ul
          className="grid grid-cols-2 gap-y-12 md:grid-cols-3 md:gap-y-16"
          style={{ columnGap: `${GAP}cqw` }}
        >
          {items.map(({ title, summary, href, shot }, index) => (
            <HangingSheet
              key={href}
              index={index}
              picture={
                <HungShot
                  shot={shot}
                  loading="lazy"
                  sizes="(max-width: 767px) 45vw, 30vw"
                />
              }
            >
              <h3 className={TITLE}>
                <Link href={href} className={SHEET_LINK}>
                  {title}
                </Link>
              </h3>
              <p className="mt-2 hidden text-base leading-snug text-pretty text-(--work-text) md:block">
                {summary}
              </p>
              <p className={NOTE}>
                See the redesign <span aria-hidden="true">→</span>
              </p>
            </HangingSheet>
          ))}

          {soon.map((note, index) => (
            <SoonSheet
              key={note}
              index={items.length + index}
              note={note}
              isBeingDrawn={index === soon.length - 1}
            />
          ))}

          {/* On phones the rope goes on behind the character. */}
          {count % PHONE_LINE.columns !== 0 && (
            <li aria-hidden="true" className="line-item relative md:hidden">
              <StillRope index={count} />
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
