/**
 * Soft shafts from the sun or moon to the character. The viewBox is in percent
 * of the hero, so the shafts keep their aim at every screen ratio.
 */
export function HeroLightBeam() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="hero-beam pointer-events-none absolute inset-0 z-[4] h-full w-full"
    >
      <defs>
        <linearGradient
          id="hero-beam-fade"
          gradientUnits="userSpaceOnUse"
          x1="17"
          y1="20"
          x2="90"
          y2="98"
        >
          <stop offset="0" stopColor="var(--beam-color)" stopOpacity="0.16" />
          <stop offset="0.35" stopColor="var(--beam-color)" stopOpacity="0.32" />
          <stop offset="0.7" stopColor="var(--beam-color)" stopOpacity="0.62" />
          <stop offset="0.88" stopColor="var(--beam-color)" stopOpacity="1" />
          <stop offset="1" stopColor="var(--beam-color)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="url(#hero-beam-fade)">
        <path d="M18 17L103 56L81 104L16 23Z" opacity="0.4" />
        <path d="M18 18L98 66L86 94L16 22Z" opacity="0.4" />
        <path d="M17 20L83 87L79 98L16 23Z" opacity="0.3" />
      </g>
    </svg>
  );
}
