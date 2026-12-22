const BIRDS = [
  { x: 0, y: 14, size: 1, delay: 0 },
  { x: 34, y: 0, size: 0.8, delay: -0.35 },
  { x: 46, y: 26, size: 0.7, delay: -0.6 },
] as const;

/** Birds in the morning and shooting stars at night. Both pass now and then. */
export function HeroSkyLife() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[4] overflow-hidden"
    >
      <div className="hero-birds">
        <svg viewBox="0 0 80 48" className="h-full w-full overflow-visible">
          {BIRDS.map(({ x, y, size, delay }) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
              <path
                d="M0 5C5 0 9 1 12 7C15 1 20 0 25 4C20 4 16 6 12 11C9 6 5 4 0 5Z"
                fill="#5a5568"
                className="hero-bird"
                style={{ animationDelay: `${delay}s` }}
              />
            </g>
          ))}
        </svg>
      </div>
      <span className="hero-star hero-star-a" />
      <span className="hero-star hero-star-b" />
    </div>
  );
}
