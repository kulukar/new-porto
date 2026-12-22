import Link from "next/link";
import { MotionFade } from "@/components/motion/MotionFade";
import { Container } from "@/components/ui/Container";
import type { DesignPrinciple } from "@/domain/portfolio";

interface ThinkingSectionProps {
  heading: string;
  principles: readonly DesignPrinciple[];
}

/** On the grass below the hill, where the meadow is already turning to night. */
export function ThinkingSection({ heading, principles }: ThinkingSectionProps) {
  return (
    <section
      aria-labelledby="thinking-heading"
      className="relative pt-28 pb-44 text-cream-50 md:pt-32 md:pb-52"
    >
      <Container>
        <MotionFade inView>
          <h2
            id="thinking-heading"
            className="font-hand text-[clamp(2.5rem,4.2vw,3.75rem)] leading-none"
          >
            {heading}
          </h2>
          <ul className="mt-8 grid gap-9 md:mt-10 md:grid-cols-3 md:gap-10 lg:gap-16">
            {principles.map(({ title, body, caseStudy }) => (
              <li key={title}>
                <h3 className="font-hand text-[1.75rem] leading-tight lg:text-[2rem]">
                  {title}
                </h3>
                <p className="mt-2 max-w-[38ch] text-base leading-relaxed text-pretty md:text-[17px]">
                  {body}
                </p>
                <Link
                  href={`/work/${caseStudy.slug}`}
                  className="mt-1.5 inline-flex min-h-11 items-center font-medium text-[#fff3b0] underline decoration-[1.5px] underline-offset-[5px] transition-colors hover:text-cream-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream-50"
                >
                  {caseStudy.label}
                </Link>
              </li>
            ))}
          </ul>
        </MotionFade>
      </Container>
    </section>
  );
}
