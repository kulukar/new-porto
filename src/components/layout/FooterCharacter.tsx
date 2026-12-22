"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const TAP_WAVE_MS = 3200;

/** Down behind the body, shortened so the hand stays hidden by the knee. */
const ARM_DOWN = { rotate: 117, scale: 0.75 };

/** Left in percent of the scene, then size in px and delay in seconds. */
const RISING_FIREFLIES = [
  [6, 4, 0],
  [17, 5, -1.7],
  [29, 4, -0.8],
  [88, 5, -2.3],
  [97, 4, -1.2],
] as const;

type Layer = "seat" | "arm" | "body" | "rest" | "head";

function LayerImage({ layer, className }: { layer: Layer; className?: string }) {
  return (
    <Image
      src={`/images/footer/character-${layer}.webp`}
      alt=""
      fill
      unoptimized
      className={className}
    />
  );
}

/**
 * Sits on the hill and looks at the moon, with a free spot next to them.
 * On hover, tap or keyboard focus they wave without turning around, the lantern
 * gets warmer and a few fireflies rise.
 */
export function FooterCharacter() {
  const [awake, setAwake] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function wake() {
    clearTimeout(timerRef.current);
    setAwake(true);
  }

  function rest() {
    clearTimeout(timerRef.current);
    setAwake(false);
  }

  function waveOnce() {
    wake();
    timerRef.current = setTimeout(() => setAwake(false), TAP_WAVE_MS);
  }

  return (
    <div className="footer-character" data-awake={awake}>
      <span aria-hidden="true" className="footer-lantern-glow" />
      <LayerImage layer="seat" />
      <div className="footer-figure">
        <motion.div
          initial={false}
          animate={
            awake
              ? { rotate: [null, 0, 9, -7, 9, -7, 0], scale: 1 }
              : ARM_DOWN
          }
          transition={
            awake
              ? {
                  rotate: {
                    duration: 2.8,
                    times: [0, 0.18, 0.34, 0.5, 0.66, 0.82, 1],
                    ease: "easeInOut",
                  },
                  scale: { duration: 0.45, ease: "easeOut" },
                }
              : { duration: 0.45, ease: "easeInOut" }
          }
          className="footer-arm-raised absolute inset-0"
        >
          <LayerImage layer="arm" />
        </motion.div>
        <LayerImage layer="body" />
        <LayerImage layer="rest" className="footer-arm-rest" />
        <motion.div
          initial={false}
          animate={{ rotate: awake ? -4 : 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="footer-head absolute inset-0"
        >
          <LayerImage layer="head" />
        </motion.div>
      </div>
      <div aria-hidden="true" className="footer-rising">
        {RISING_FIREFLIES.map(([left, size, delay]) => (
          <span
            key={left}
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </div>
      <button
        type="button"
        aria-label="Wave at Sareh"
        onClick={waveOnce}
        onPointerEnter={(event) => event.pointerType === "mouse" && wake()}
        onPointerLeave={(event) => event.pointerType === "mouse" && rest()}
        onFocus={(event) =>
          event.currentTarget.matches(":focus-visible") && wake()
        }
        onBlur={rest}
        className={cn(
          "pointer-events-auto absolute top-[6%] left-[36%] h-[88%] w-[50%] cursor-pointer rounded-3xl",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream-50",
        )}
      />
    </div>
  );
}
