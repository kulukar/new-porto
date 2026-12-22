"use client";

import {
  type MotionStyle,
  type MotionValue,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { Container } from "@/components/ui/Container";
import type { ProcessContent, ProcessStep } from "@/domain/portfolio";
import { ProcessPhone } from "@/features/home/components/ProcessPhone";

interface ProcessSectionProps {
  content: ProcessContent;
}

/** The scroll ranges where one stage is brushed over into the next. */
const TO_WIREFRAME = [0.16, 0.42] as const;
const TO_FINAL = [0.56, 0.84] as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function useStage(
  progress: MotionValue<number>,
  [start, end]: readonly [number, number],
) {
  const reduceMotion = useReducedMotion();
  return useTransform(progress, (value) => {
    const share = clamp((value - start) / (end - start));
    return reduceMotion ? Math.round(share) : share;
  });
}

interface StepProps {
  step: ProcessStep;
  index: number;
  /** Runs from 0 at the first step to 2 at the last. */
  stage: MotionValue<number>;
}

function Step({ step, index, stage }: StepProps) {
  const on = useTransform(stage, (value) =>
    Math.round(value) === index ? 1 : 0,
  );

  return (
    <motion.li
      style={{ "--on": on } as MotionStyle}
      className="process-step col-start-1 row-start-1 flex gap-4 md:col-auto md:row-auto"
    >
      <span
        aria-hidden="true"
        className="process-dot mt-2 size-2.5 shrink-0 rounded-full border-[1.5px] border-[#fff3b0]"
      />
      <div>
        <h3 className="text-lg leading-snug font-semibold text-(--work-text) lg:text-xl">
          {step.title}
        </h3>
        <p className="mt-1 max-w-[36ch] text-base leading-normal text-pretty text-(--work-text)">
          {step.body}
        </p>
      </div>
    </motion.li>
  );
}

/** Sits inside Selected Work's painting, so the walk goes on into the night. */
export function ProcessSection({ content }: ProcessSectionProps) {
  const { steps, phone, closing, source } = content;
  const sceneRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: enter } = useScroll({
    target: sceneRef,
    offset: ["start end", "start start"],
  });
  const opacity = useTransform(enter, [0.5, 0.72], [0, 1]);
  const toWireframe = useStage(scrollYProgress, TO_WIREFRAME);
  const toFinal = useStage(scrollYProgress, TO_FINAL);
  const stage = useTransform(() => toWireframe.get() + toFinal.get());

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="work-scene-dark relative"
    >
      <div
        ref={sceneRef}
        className="[@media(min-height:600px)]:min-h-[280svh]"
      >
        <motion.div
          style={{ opacity }}
          className="top-0 flex min-h-svh items-center [@media(min-height:600px)]:sticky"
        >
          <Container className="grid items-center gap-6 pt-8 pb-28 md:grid-cols-12 md:gap-10 md:pb-24">
            <div className="work-copy relative z-0 process-copy contents max-md:before:hidden md:col-span-6 md:block">
              <div className="relative">
                <h2
                  id="process-heading"
                  className="font-hand text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[0.95] text-(--work-text)"
                >
                  {content.heading}
                </h2>
                <p className="mt-3 max-w-[36ch] text-lg leading-normal text-pretty text-(--work-text) md:mt-5 lg:text-xl">
                  {content.description}
                </p>
              </div>
              <ol className="order-3 grid md:mt-10 md:gap-6">
                {steps.map((step, index) => (
                  <Step
                    key={step.title}
                    step={step}
                    index={index}
                    stage={stage}
                  />
                ))}
              </ol>
            </div>
            <div className="order-2 md:col-span-6">
              <ProcessPhone
                phone={phone}
                toWireframe={toWireframe}
                toFinal={toFinal}
              />
            </div>
          </Container>
        </motion.div>
      </div>

      <Container className="pt-10 pb-16 sm:pb-20 lg:pb-28">
        <div className="work-copy relative z-0 max-w-2xl">
          <p className="font-hand text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.15] text-balance text-(--work-text)">
            {closing}
          </p>
          <Link
            href={source.href}
            prefetch
            className="group mt-4 inline-flex min-h-11 items-center gap-2 text-base font-medium text-(--work-text) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--work-text)"
          >
            <span className="underline decoration-[1.5px] underline-offset-[6px]">
              {source.label}
            </span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
        </div>
      </Container>
    </section>
  );
}
