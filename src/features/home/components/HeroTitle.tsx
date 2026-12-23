"use client";

import { Fragment, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { getSplashPhase, SPLASH_END_EVENT } from "@/lib/splash";

const SECONDS_PER_LETTER = 0.042;
const START_DELAY = 0.15;

let hasPlayed = false;

/** Writes the headline word by word with a brush edge, once per page load. */
export function HeroTitle({ title }: { title: string }) {
  const [isWritten, setIsWritten] = useState(() => hasPlayed);

  useEffect(() => {
    /** The splash brings the headline in, so it is not written again. */
    function handleSplashEnd() {
      if (getSplashPhase() !== "done") return;
      hasPlayed = true;
      setIsWritten(true);
    }
    window.addEventListener(SPLASH_END_EVENT, handleSplashEnd);
    return () => window.removeEventListener(SPLASH_END_EVENT, handleSplashEnd);
  }, []);

  const words = title.split(" ");
  const starts = words.map(
    (_, index) =>
      START_DELAY +
      words.slice(0, index).join("").length * SECONDS_PER_LETTER,
  );

  return (
    <h1
      id="hero-heading"
      className={cn(
        "max-w-[5.8em] font-hand text-[min(9.7vw,3.25rem)] font-normal leading-none sm:max-w-[9.2em] sm:text-[clamp(2.5rem,min(6.4vw,10svh),3.25rem)] lg:text-[clamp(3rem,min(5.2vw,9svh),5.5rem)] text-ink-950",
        isWritten ? "hero-title-written" : "hero-title-writing",
      )}
    >
      {isWritten
        ? title
        : words.map((word, index) => (
            <Fragment key={`${word}-${index}`}>
              {index > 0 && " "}
              <span
                className="hero-word"
                style={{
                  animationDelay: `${starts[index].toFixed(3)}s`,
                  animationDuration: `${(word.length * SECONDS_PER_LETTER * 1.7).toFixed(3)}s`,
                }}
                onAnimationEnd={
                  index === words.length - 1
                    ? () => {
                        hasPlayed = true;
                        setIsWritten(true);
                      }
                    : undefined
                }
              >
                {word}
              </span>
            </Fragment>
          ))}
    </h1>
  );
}
