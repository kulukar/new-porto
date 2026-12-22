"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const WAVE_MS = 2600;
/** In paint order. The arm sits behind the body, the two poses swap. */
const LAYERS = ["seat", "arm", "back", "look"] as const;

/**
 * Sits on the hill and looks at the moon, with a free spot next to them.
 * On hover, tap or keyboard focus they look back and wave.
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
    timerRef.current = setTimeout(() => setAwake(false), WAVE_MS);
  }

  return (
    <div className="footer-character" data-awake={awake}>
      <span aria-hidden="true" className="footer-lantern-glow" />
      {LAYERS.map((layer) => (
        <Image
          key={layer}
          src={`/images/footer/character-${layer}.webp`}
          alt=""
          fill
          unoptimized
          className={`footer-pose footer-pose-${layer}`}
        />
      ))}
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
