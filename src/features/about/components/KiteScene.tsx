"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import { VariantImage } from "@/components/ui/VariantImage";
import type { AboutContent, Workplace } from "@/domain/portfolio";
import { BOWS, useKiteWind } from "@/features/about/hooks/useKiteWind";
import { GrassTuft } from "@/features/home/components/GrassTuft";

interface KiteSceneProps {
  content: AboutContent;
}

const PAINTING_SIZES = "(max-width: 1279px) 2016px, 100vw";
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--work-text)";

function Kite({ workplace }: { workplace: Workplace }) {
  const { id, company, role, period, note, caseStudies, kite } = workplace;

  return (
    <li className="kite" data-kite={id}>
      <div className="kite-sail">
        <Image
          src={kite.src}
          alt=""
          width={396}
          height={528}
          unoptimized
          loading="eager"
          draggable={false}
          className="h-auto w-full select-none"
        />
      </div>
      <div className="kite-label">
        <h3 className="font-hand text-[1.75rem] leading-none">{company}</h3>
        <p className="mt-1.5 text-[15px] leading-snug font-medium">{role}</p>
        <p className="text-sm leading-snug text-(--work-muted)">{period}</p>
        <p className="mt-1.5 text-[15px] leading-snug text-pretty">{note}</p>
        {caseStudies.length > 0 && (
          <ul className="mt-0.5 flex flex-wrap gap-x-3.5">
            {caseStudies.map(({ slug, label }) => (
              <li key={slug}>
                <Link
                  href={`/work/${slug}`}
                  className={`inline-flex min-h-8 items-center text-[15px] font-semibold underline decoration-[1.5px] underline-offset-4 hover:decoration-[3px] max-xl:min-h-11 ${FOCUS_RING}`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

/** Drawn by useKiteWind, which knows where the kites and the hand are. */
function Strings({ workplaces }: { workplaces: readonly Workplace[] }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      className="kite-strings pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      {workplaces.map(({ id, kite: { colors } }) => (
        <g key={id} data-line={id}>
          <path data-string="" className="kite-string-edge" />
          <path data-string="" className="kite-string" />
          <path
            data-tail=""
            stroke={colors[0]}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {BOWS.map((position, index) => (
            <path
              key={position}
              data-bow=""
              d="M0 0L-12-7V7ZM0 0L12-7V7Z"
              fill={colors[index % 2 === 0 ? 1 : 0]}
              stroke="#3b2a24"
              strokeOpacity="0.45"
              strokeLinejoin="round"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

function SweatDrops() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 130"
      fill="#dff4ff"
      stroke="#6fa9c9"
      strokeWidth="3.5"
      className="kite-sweat"
    >
      <path d="M40 6Q10 32 24 50Q40 62 50 44Q56 28 40 6Z" />
      <path d="M18 80Q-4 98 6 112Q18 121 25 107Q29 95 18 80Z" />
    </svg>
  );
}

/** The meadow from the home page, mirrored so the hill is on the left. It hangs
    from the character's feet, so they stand on the same grass at any size. */
function Meadow({ meadow }: Pick<AboutContent, "meadow">) {
  return (
    <div aria-hidden="true" className="kite-meadow">
      <VariantImage
        set={meadow.day}
        alt=""
        fill
        loading="eager"
        fetchPriority="high"
        sizes={PAINTING_SIZES}
        className="work-sky-day object-cover"
      />
      <VariantImage
        set={meadow.night}
        alt=""
        fill
        loading="eager"
        sizes={PAINTING_SIZES}
        className="kite-meadow-night object-cover"
      />
    </div>
  );
}

export function KiteScene({ content }: KiteSceneProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const tug = useKiteWind(sceneRef);

  return (
    <section
      aria-labelledby="about-heading"
      className="work-scene kite-scene relative text-(--work-text)"
    >
      <Meadow meadow={content.meadow} />
      <Container>
        <div ref={sceneRef} className="kite-stage">
          <div className="kite-intro">
            <h1
              id="about-heading"
              className="font-hand text-[clamp(2.75rem,4.7vw,5rem)] leading-[0.98] text-balance"
            >
              {content.heading}
            </h1>
            <p className="mt-4 max-w-[42ch] text-lg leading-normal text-pretty lg:mt-5">
              {content.intro}
            </p>
            <h2 className="mt-3 text-lg leading-normal font-semibold">
              {content.workHeading}
            </h2>
          </div>

          <Strings workplaces={content.workplaces} />

          <ol className="kite-list">
            {content.workplaces.map((workplace) => (
              <Kite key={workplace.id} workplace={workplace} />
            ))}
          </ol>

          <div className="kite-flyer">
            <span aria-hidden="true" className="kite-flyer-shadow" />
            <button
              type="button"
              onClick={tug}
              aria-label="Pull on the kite strings"
              className={`kite-flyer-body relative block w-full cursor-pointer rounded-2xl ${FOCUS_RING}`}
            >
              <Image
                src={content.characterSrc}
                alt=""
                width={633}
                height={1046}
                unoptimized
                loading="eager"
                draggable={false}
                className="kite-flyer-figure h-auto w-full select-none"
              />
              <span data-hand="" aria-hidden="true" className="kite-hand" />
              <SweatDrops />
            </button>
            <p className="sr-only">{content.characterAlt}</p>
            <GrassTuft className="hero-grass pointer-events-none absolute bottom-[-2.5%] left-[36%] h-[10%] w-[72%]" />
          </div>
        </div>
      </Container>
    </section>
  );
}
