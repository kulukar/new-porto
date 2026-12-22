/** The dark patches on the moon. Fills the disc it sits in. */
export function MoonCraters() {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full blur-[1.5px]"
    >
      <g fill="#98a2c6" opacity="0.42">
        <path d="M36 21C47 15 59 22 56 33C52 43 37 44 31 35C28 29 30 24 36 21Z" />
        <path d="M69 41C78 37 88 44 85 54C81 62 69 60 66 52C64 47 65 43 69 41Z" />
        <path d="M20 53C27 49 34 54 32 62C29 68 20 67 17 61C16 57 17 55 20 53Z" />
        <path d="M49 63C56 60 63 65 60 72C57 78 47 76 45 70C44 67 45 65 49 63Z" />
      </g>
    </svg>
  );
}
