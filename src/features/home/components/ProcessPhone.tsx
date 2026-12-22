"use client";

import { type MotionValue, motion, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { VariantImage } from "@/components/ui/VariantImage";
import type { ProcessContent } from "@/domain/portfolio";

/** The phone cutout, and the area the stages fill. It reaches 5px under the
 * bezel. The frame image on top gives the screen its real corners. */
const FRAME = { width: 646, height: 1335 };
const SCREEN = { x: 21, y: 16, width: 604, height: 1303, radius: 84 };
const SIZES = "(max-width: 767px) 50vw, 400px";

const EDGE_POINTS = 40;
/** How far the edge leans and wobbles, as a share of the screen's width. */
const EDGE_LEAN = 0.22;
const EDGE_REACH = 0.16;

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

/** A leaning, hand-brushed edge. At 0 it is off the left side, at 1 the right. */
function brushEdge(progress: number) {
  const middle = -EDGE_REACH + progress * (1 + EDGE_REACH * 2);
  return Array.from({ length: EDGE_POINTS + 1 }, (_, index) => {
    const y = index / EDGE_POINTS;
    const wobble =
      0.018 * Math.sin(index * 1.9) + 0.012 * Math.sin(index * 4.3);
    return [middle + (0.5 - y) * EDGE_LEAN + wobble, y] as const;
  });
}

interface WipeProps {
  progress: MotionValue<number>;
  children: ReactNode;
}

/** Holds the earlier stage and brushes it away from left to right. */
function Wipe({ progress, children }: WipeProps) {
  const clipPath = useTransform(progress, (value) => {
    const edge = brushEdge(value).map(
      ([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`,
    );
    return `polygon(${edge.join(",")},120% 100%,120% 0%)`;
  });
  const line = useTransform(progress, (value) => {
    const edge = brushEdge(value).map(
      ([x, y]) =>
        `${(x * SCREEN.width).toFixed(1)} ${(y * SCREEN.height).toFixed(1)}`,
    );
    return `M${edge.join("L")}`;
  });

  return (
    <>
      <motion.div style={{ clipPath }} className="absolute inset-0">
        {children}
      </motion.div>
      <svg
        viewBox={`0 0 ${SCREEN.width} ${SCREEN.height}`}
        className="absolute inset-0 h-full w-full"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <motion.path d={line} stroke="#ffe078" strokeOpacity="0.35" strokeWidth="26" />
        <motion.path d={line} stroke="#fff3b0" strokeWidth="8" />
      </svg>
    </>
  );
}

const FLOW_NODES = [
  { label: "Login / Sign up", x: 307, y: 190, width: 300 },
  { label: "Home", x: 307, y: 350, width: 300, current: true },
  { label: "Course list", x: 162, y: 540, width: 260 },
  { label: "Course detail", x: 162, y: 680, width: 260 },
  { label: "Learning", x: 162, y: 820, width: 260 },
  { label: "Practice", x: 452, y: 540, width: 260 },
  { label: "Assessment", x: 452, y: 680, width: 260 },
  { label: "Practice & assessment", x: 307, y: 1000, width: 420 },
  { label: "Certificate", x: 307, y: 1160, width: 300 },
] as const;
const FLOW_VIEW = "0 -9 614 1325";
const FLOW_NODE_HEIGHT = 84;
const FLOW_LINES =
  "M307 232V308M307 392V440M162 498V440H452V498M162 582V638M162 722V778M452 582V638M162 862V910H452M452 722V910M307 910V958M307 1042V1118";

/** The app's user flow, redrawn upright so it stays readable on a phone. */
function FlowScreen() {
  return (
    <svg
      viewBox={FLOW_VIEW}
      className="h-full w-full bg-[#071330]"
      fontSize="34"
      fontWeight="500"
      textAnchor="middle"
    >
      <path d={FLOW_LINES} fill="none" stroke="#5b9bf0" strokeWidth="4" />
      {FLOW_NODES.map((node) => {
        const current = "current" in node;
        return (
          <g key={node.label}>
            <rect
              x={node.x - node.width / 2}
              y={node.y - FLOW_NODE_HEIGHT / 2}
              width={node.width}
              height={FLOW_NODE_HEIGHT}
              rx="20"
              fill={current ? "#fff3b0" : "#10234d"}
              stroke={current ? "#fff3b0" : "#5b9bf0"}
              strokeWidth="3"
            />
            <text
              x={node.x}
              y={node.y + 12}
              fill={current ? "#10172b" : "#f2f6ff"}
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

interface ProcessPhoneProps {
  phone: ProcessContent["phone"];
  toWireframe: MotionValue<number>;
  toFinal: MotionValue<number>;
}

export function ProcessPhone({
  phone,
  toWireframe,
  toFinal,
}: ProcessPhoneProps) {
  return (
    <div
      role="img"
      aria-label={phone.alt}
      className="work-shot-phones relative mx-auto w-full [--phone-height:max(44svh,300px)] md:[--phone-height:max(76svh,420px)]"
      style={{
        aspectRatio: `${FRAME.width} / ${FRAME.height}`,
        maxWidth: `calc(var(--phone-height) * ${FRAME.width / FRAME.height})`,
      }}
    >
      <VariantImage set={phone.final} alt="" fill sizes={SIZES} />
      <div
        className="absolute overflow-hidden"
        style={{
          left: pct(SCREEN.x, FRAME.width),
          top: pct(SCREEN.y, FRAME.height),
          width: pct(SCREEN.width, FRAME.width),
          height: pct(SCREEN.height, FRAME.height),
          borderRadius: `${pct(SCREEN.radius, SCREEN.width)} / ${pct(SCREEN.radius, SCREEN.height)}`,
        }}
      >
        <Wipe progress={toFinal}>
          <VariantImage set={phone.wireframe} alt="" fill sizes={SIZES} />
        </Wipe>
        <Wipe progress={toWireframe}>
          <FlowScreen />
        </Wipe>
      </div>
      <VariantImage set={phone.frame} alt="" fill sizes={SIZES} />
    </div>
  );
}
