"use client";

import Image from "next/image";
import { type CSSProperties, useMemo, useRef } from "react";
import type { CaseStudyDecision } from "@/domain/portfolio";
import {
  BRIDGE_HEIGHT,
  type BridgeShape,
  type BridgeStop,
  CHARACTER,
  getBridge,
  getDecisionId,
  getHangerPath,
  getRopePath,
  PLANK,
  POST,
  RAIL,
} from "@/features/case-study/bridge";
import { useBridgeWalk } from "@/features/case-study/hooks/useBridgeWalk";
import { cn } from "@/lib/cn";

/** From carrying every plank to standing on the other side with free hands. */
const POSES = ["carry", "strain", "balance", "cheer"] as const;
const LEAF_COLORS = ["#8fbf3f", "#e9b93a", "#6fa53a", "#b9d25a", "#d98f3a"];

function Rope({ path, name }: { path: string; name: "deck" | "handrail" }) {
  return (
    <>
      <path data-rail={name} d={path} stroke="#5a3a1c" strokeWidth="8" />
      <path
        data-rail={name}
        d={path}
        stroke="#dcb67a"
        strokeWidth="4"
        strokeDasharray="9 4"
      />
    </>
  );
}

function RopeLayer({
  bridge,
  isFront = false,
}: {
  bridge: BridgeShape;
  isFront?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      width={bridge.width}
      height={BRIDGE_HEIGHT}
      fill="none"
      strokeLinejoin="round"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {isFront ? (
        <>
          <path
            data-hangers=""
            d={getHangerPath(bridge)}
            stroke="#a47a45"
            strokeWidth="3"
          />
          <Rope name="handrail" path={getRopePath(bridge, RAIL)} />
        </>
      ) : (
        <Rope name="deck" path={getRopePath(bridge, -10)} />
      )}
    </svg>
  );
}

/** Blown along by the same wind that rocks the bridge. */
function Leaves() {
  return LEAF_COLORS.map((color, index) => (
    <svg
      key={index}
      data-leaf=""
      aria-hidden="true"
      viewBox="0 0 20 10"
      className="bridge-leaf"
    >
      <path d="M0 5Q8-3 20 5Q8 13 0 5Z" fill={color} />
      <path d="M2 5H17" stroke="#31501f" strokeOpacity="0.5" />
    </svg>
  ));
}

function Posts({ bridge }: { bridge: BridgeShape }) {
  return [bridge.left - 40, bridge.right + 40 - POST.width].map((x) => (
    <span
      key={x}
      aria-hidden="true"
      className="bridge-wood bridge-post"
      style={{
        left: x,
        top: bridge.getDeck(bridge.left) + 20 - POST.height,
        width: POST.width,
        height: POST.height,
      }}
    />
  ));
}

/** Walks the bridge with the planks that are still to be laid on their back. */
function Walker({
  count,
  stop,
  onPush,
}: {
  count: number;
  stop: BridgeStop;
  onPush: () => void;
}) {
  return (
    <div
      data-walker=""
      data-pose="carry"
      className="bridge-walker"
      style={{ transform: `translate3d(${stop.x}px, ${stop.y}px, 0)` }}
    >
      <span className="bridge-shadow" />
      <button
        type="button"
        data-body=""
        onClick={onPush}
        aria-label="Give the bridge a push"
        className="bridge-body"
        style={CHARACTER}
      >
        <span className="bridge-sway">
          {Array.from({ length: count }, (_, index) => (
            <span
              key={index}
              data-load=""
              className="bridge-wood bridge-load"
              style={{ "--index": index } as CSSProperties}
            />
          ))}
          {POSES.map((pose) => (
            <Image
              key={pose}
              src={`/images/case-study/character-${pose}.webp`}
              alt=""
              width={480}
              height={720}
              unoptimized
              loading="eager"
              draggable={false}
              data-pose={pose}
              className="bridge-pose"
            />
          ))}
        </span>
      </button>
    </div>
  );
}

interface BridgeProps {
  decisions: readonly Pick<CaseStudyDecision, "plank" | "title">[];
}

/** Stays at the bottom of the screen while the case study is read. */
export function Bridge({ decisions }: BridgeProps) {
  const bandRef = useRef<HTMLDivElement>(null);
  const bridge = useMemo(() => getBridge(decisions.length), [decisions.length]);
  const pushBridge = useBridgeWalk(bandRef, bridge);

  return (
    <div ref={bandRef} className="bridge-band">
      <div aria-hidden="true" className="bridge-mist">
        <div className="bridge-painting" />
      </div>
      <div aria-hidden="true" className="bridge-water" />

      <Leaves />

      <div
        data-world=""
        className="bridge-world"
        style={{ width: bridge.width, height: BRIDGE_HEIGHT }}
      >
        <span aria-hidden="true" className="bridge-cliff" style={{ right: bridge.width - bridge.left }} />
        <span aria-hidden="true" className="bridge-cliff bridge-cliff-far" style={{ left: bridge.right }} />
        <RopeLayer bridge={bridge} />

        <nav aria-label="Decisions in this case study">
          <ol>
            {decisions.map(({ plank, title }, index) => {
              const { x, y, tilt } = bridge.planks[index];
              return (
                <li key={title}>
                  <a
                    href={`#${getDecisionId(index)}`}
                    aria-label={`Decision ${index + 1}: ${title}`}
                    data-plank=""
                    className="bridge-plank"
                    style={{
                      left: x,
                      top: y - 4,
                      width: PLANK.width,
                      height: PLANK.height,
                      rotate: `${tilt.toFixed(2)}deg`,
                    }}
                  >
                    <span data-wood="" className={cn("bridge-wood", "bridge-plank-wood")}>
                      {plank}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <Posts bridge={bridge} />
        <Walker
          count={decisions.length}
          stop={bridge.stops[0]}
          onPush={pushBridge}
        />
        <RopeLayer bridge={bridge} isFront />
      </div>
    </div>
  );
}
