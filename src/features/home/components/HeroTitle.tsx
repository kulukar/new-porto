"use client";

import { Fragment, useState } from "react";
import { cn } from "@/lib/cn";

const SECONDS_PER_LETTER = 0.042;
const START_DELAY = 0.15;

let hasPlayed = false;

/** Writes the headline word by word with a brush edge, once per page load. */
export function HeroTitle({ title }: { title: string }) {
  const [isWritten, setIsWritten] = useState(() => hasPlayed);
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
        "max-w-[9em] text-balance font-hand text-[clamp(3.25rem,min(7.2vw,12svh),6.5rem)] font-normal leading-[0.98] text-ink-950",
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
