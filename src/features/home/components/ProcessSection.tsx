import Link from "next/link";
import { Container } from "@/components/ui/Container";
import {
  type LightboxImage,
  ZoomableImage,
} from "@/components/ui/ZoomableImage";
import type { CaseStudy, ProcessContent } from "@/domain/portfolio";
import { cn } from "@/lib/cn";

type TokenKind = "keyword" | "key" | "string" | "plain";
type CodeLine = readonly (readonly [TokenKind, string])[];

const tokenClass: Record<TokenKind, string> = {
  keyword: "text-white/55",
  key: "text-surface-0",
  string: "text-brand-100",
  plain: "text-white/55",
};

const CANVAS_WIDTH = 1600;
const CANVAS_HEIGHT = 960;
const FRAME_SLOTS = [
  { x: 0, y: 40, w: 600 },
  { x: 690, y: 195, w: 420 },
  { x: 1180, y: 20, w: 420 },
] as const;
const CODE_SLOT = { x: 240, y: 590, w: 780 };
const CODE_TARGET_Y = CODE_SLOT.y + 110;
const LINK_SLOT = { x: 1120, y: 830 };
const GAP = 10;

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

function buildCodeLines(exportName: string, study: CaseStudy): CodeLine[] {
  const [decision] = study.decisions;
  const field = (key: string, value: string): CodeLine => [
    ["plain", "  "],
    ["key", key],
    ["plain", ": "],
    ["string", `"${value}"`],
    ["plain", ","],
  ];

  return [
    [
      ["keyword", "export const "],
      ["key", exportName],
      ["plain", ": "],
      ["key", "CaseStudy"],
      ["plain", " = {"],
    ],
    field("role", study.role),
    field("platform", study.platform),
    [
      ["plain", "  "],
      ["key", "decisions"],
      ["plain", ": ["],
    ],
    [
      ["plain", "    { "],
      ["key", "title"],
      ["plain", ": "],
      ["string", `"${decision.title}"`],
      ["plain", ", … },"],
    ],
    [["plain", "    …"]],
    [["plain", "  ],"]],
    [["plain", "};"]],
  ];
}

function FrameLabel({ title, meta }: { title: string; meta?: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3 text-xs">
      <span className="truncate text-white/70">{title}</span>
      {meta && (
        <span className="shrink-0 text-white/55 tabular-nums opacity-0 transition-opacity duration-150 group-hover/slot:opacity-100 group-focus-within/slot:opacity-100">
          {meta}
        </span>
      )}
    </div>
  );
}

function SelectionOutline() {
  const handle = "absolute h-2 w-2 border border-brand-600 bg-surface-0";
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-0 ring-1 ring-brand-600 transition-opacity duration-150 group-hover/frame:opacity-100 group-focus-within/frame:opacity-100"
    >
      <span className={`${handle} -top-1 -left-1`} />
      <span className={`${handle} -top-1 -right-1`} />
      <span className={`${handle} -bottom-1 -left-1`} />
      <span className={`${handle} -right-1 -bottom-1`} />
    </span>
  );
}

function Frame({
  images,
  index,
  sizes,
}: {
  images: readonly LightboxImage[];
  index: number;
  sizes: string;
}) {
  return (
    <div className="group/frame relative">
      <ZoomableImage
        images={images}
        index={index}
        sizes={sizes}
        className="block h-auto w-full"
      />
      <SelectionOutline />
    </div>
  );
}

function Caption({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <p className={cn("mt-3 text-sm leading-[1.55] text-white/70", className)}>
      {children}
    </p>
  );
}

function CodePanel({
  filePath,
  lines,
}: {
  filePath: string;
  lines: CodeLine[];
}) {
  return (
    <div className="group/frame relative rounded-[8px] border border-white/10 bg-charcoal-900/90 shadow-[0_24px_60px_rgb(0_0_0/45%)]">
      <p className="border-b border-white/10 px-4 py-2.5 font-mono text-xs text-white/55">
        {filePath}
      </p>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[12px] leading-[1.65]">
        <code>
          {lines.map((line, lineIndex) => (
            <span key={lineIndex} className="block whitespace-pre">
              {line.map(([kind, text], tokenIndex) => (
                <span key={tokenIndex} className={tokenClass[kind]}>
                  {text}
                </span>
              ))}
            </span>
          ))}
        </code>
      </pre>
      <SelectionOutline />
    </div>
  );
}

function Connector({
  d,
  start,
  head,
}: {
  d: string;
  start: [number, number];
  head: string;
}) {
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke="var(--color-brand-600)"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx={start[0]}
        cy={start[1]}
        r="5"
        fill="var(--color-brand-600)"
        stroke="var(--color-surface-0)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={head}
        fill="none"
        stroke="var(--color-brand-600)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}

function curve(x1: number, y1: number, x2: number, y2: number) {
  const mid = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
}

function arrowRight(x: number, y: number) {
  return `M ${x - 10} ${y - 7} L ${x} ${y} L ${x - 10} ${y + 7}`;
}

function arrowLeft(x: number, y: number) {
  return `M ${x + 10} ${y - 7} L ${x} ${y} L ${x + 10} ${y + 7}`;
}

function StackedConnector() {
  return (
    <div aria-hidden="true" className="flex flex-col items-center py-4">
      <span className="h-2.5 w-2.5 rounded-full border border-surface-0 bg-brand-600" />
      <span className="h-8 w-0.5 bg-brand-600" />
      <svg width="14" height="9" viewBox="0 0 14 9" fill="none">
        <path
          d="M1.5 1.5L7 7.5L12.5 1.5"
          stroke="var(--color-brand-600)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function SourceLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      prefetch
      className="inline-flex items-center gap-2 text-sm text-white/75 underline-offset-4 transition-colors hover:text-surface-0 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600"
    >
      <span>{label}</span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}

interface ProcessSectionProps {
  content: ProcessContent;
}

export function ProcessSection({ content }: ProcessSectionProps) {
  const { steps, code, source } = content;
  const images: LightboxImage[] = steps.map((step) => ({
    src: step.imageSrc,
    alt: step.imageAlt,
    title: step.title,
    width: step.imageWidth,
    height: step.imageHeight,
  }));
  const codeLines = buildCodeLines(code.exportName, code.caseStudy);

  const frames = FRAME_SLOTS.map((slot, index) => {
    const image = images[index];
    const h = (slot.w * image.height) / image.width;
    return { ...slot, h, midY: slot.y + h / 2 };
  });
  const [flow, wire, ui] = frames;
  const dropX = ui.x + ui.w * 0.86;
  const codeRight = CODE_SLOT.x + CODE_SLOT.w + GAP;

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="relative isolate overflow-x-clip bg-charcoal-950 text-surface-0"
    >
      <div
        aria-hidden="true"
        className="figma-dot-grid figma-dot-mask pointer-events-none absolute inset-0"
      />

      <Container className="relative z-10 pt-14 pb-20 sm:pt-18 sm:pb-24 lg:pt-20">
        <div className="max-w-2xl">
          <h2
            id="process-heading"
            className="font-title text-[clamp(2.5rem,5vw,4.25rem)] font-normal leading-[0.95] tracking-[0.01em]"
          >
            {content.heading}
          </h2>
          <p className="mt-3 max-w-[54ch] text-base leading-6 text-white/85">
            {content.description}
          </p>
        </div>

        <div
          className="relative mt-16 hidden xl:block"
          style={{ aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}` }}
        >
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <Connector
              d={curve(flow.x + flow.w, flow.midY, wire.x - GAP, wire.midY)}
              start={[flow.x + flow.w, flow.midY]}
              head={arrowRight(wire.x - GAP, wire.midY)}
            />
            <Connector
              d={curve(wire.x + wire.w, wire.midY, ui.x - GAP, ui.midY)}
              start={[wire.x + wire.w, wire.midY]}
              head={arrowRight(ui.x - GAP, ui.midY)}
            />
            <Connector
              d={`M ${dropX} ${ui.y + ui.h} C ${dropX} ${CODE_TARGET_Y}, ${dropX} ${CODE_TARGET_Y}, ${dropX - 120} ${CODE_TARGET_Y} L ${codeRight} ${CODE_TARGET_Y}`}
              start={[dropX, ui.y + ui.h]}
              head={arrowLeft(codeRight, CODE_TARGET_Y)}
            />
          </svg>

          {frames.map((frame, index) => {
            const step = steps[index];
            return (
              <div
                key={step.number}
                className="group/slot absolute"
                style={{
                  left: pct(frame.x, CANVAS_WIDTH),
                  top: pct(frame.y, CANVAS_HEIGHT),
                  width: pct(frame.w, CANVAS_WIDTH),
                }}
              >
                <div className="absolute bottom-full w-full">
                  <FrameLabel
                    title={step.title}
                    meta={`${step.imageWidth} × ${step.imageHeight}`}
                  />
                </div>
                <Frame
                  images={images}
                  index={index}
                  sizes={`${Math.round((frame.w / CANVAS_WIDTH) * 100)}vw`}
                />
                <Caption
                  className={index === 2 ? "max-w-[70%]" : "max-w-[44ch]"}
                >
                  {step.body}
                </Caption>
              </div>
            );
          })}

          <div
            className="absolute"
            style={{
              left: pct(CODE_SLOT.x, CANVAS_WIDTH),
              top: pct(CODE_SLOT.y, CANVAS_HEIGHT),
              width: pct(CODE_SLOT.w, CANVAS_WIDTH),
            }}
          >
            <div className="absolute bottom-full w-full">
              <FrameLabel title={code.title} />
            </div>
            <CodePanel filePath={code.filePath} lines={codeLines} />
            <Caption className="max-w-[52ch]">{code.body}</Caption>
          </div>

          <div
            className="absolute"
            style={{
              left: pct(LINK_SLOT.x, CANVAS_WIDTH),
              top: pct(LINK_SLOT.y, CANVAS_HEIGHT),
            }}
          >
            <SourceLink href={source.href} label={source.label} />
          </div>
        </div>

        <ol className="mx-auto mt-12 max-w-2xl xl:hidden">
          {steps.map((step, index) => (
            <li key={step.number} className="group/slot">
              <FrameLabel
                title={step.title}
                meta={`${step.imageWidth} × ${step.imageHeight}`}
              />
              <Frame
                images={images}
                index={index}
                sizes="(max-width: 672px) 92vw, 672px"
              />
              <Caption>{step.body}</Caption>
              <StackedConnector />
            </li>
          ))}
          <li>
            <FrameLabel title={code.title} />
            <CodePanel filePath={code.filePath} lines={codeLines} />
            <Caption>{code.body}</Caption>
          </li>
          <li className="mt-6">
            <SourceLink href={source.href} label={source.label} />
          </li>
        </ol>
      </Container>
    </section>
  );
}
