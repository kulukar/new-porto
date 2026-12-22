const DISC_PATH =
  "M100 41C134 39 160 66 160 99C161 133 135 160 101 160C66 161 40 134 40 101C39 67 66 42 100 41Z";

/** Sun and moon for the hero sky. globals.css shows the one that fits the daypart. */
export function HeroCelestial() {
  return (
    <div
      aria-hidden="true"
      className="hero-celestial pointer-events-none absolute z-[4]"
    >
      <svg viewBox="0 0 200 200" className="hero-sun h-full w-full">
        <defs>
          <radialGradient id="hero-sun-fill" cx="42%" cy="38%" r="66%">
            <stop offset="0" stopColor="#fffdf0" />
            <stop offset="0.55" stopColor="#fff1bd" />
            <stop offset="1" stopColor="#ffd277" />
          </radialGradient>
          <filter id="hero-sun-paint" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="4" />
            <feGaussianBlur stdDeviation="0.7" />
          </filter>
        </defs>
        <g filter="url(#hero-sun-paint)">
          <path d={DISC_PATH} fill="url(#hero-sun-fill)" />
          <path
            d="M62 128C84 146 122 148 146 122C138 148 118 157 99 156C82 155 69 144 62 128Z"
            fill="#ffc061"
            opacity="0.4"
          />
          <path
            d="M22 139C44 128 62 137 82 131C100 125 118 136 138 132C120 144 96 141 78 146C56 151 40 143 22 139Z"
            fill="#fbe3cb"
            opacity="0.92"
          />
          <path
            d="M104 151C122 143 142 149 178 143C160 154 130 158 104 151Z"
            fill="#fdeada"
            opacity="0.85"
          />
        </g>
      </svg>

      <svg viewBox="0 0 200 200" className="hero-moon h-full w-full">
        <defs>
          <radialGradient id="hero-moon-fill" cx="38%" cy="36%" r="72%">
            <stop offset="0" stopColor="#fffbea" />
            <stop offset="0.6" stopColor="#f1ecd8" />
            <stop offset="1" stopColor="#b9c0dc" />
          </radialGradient>
          <filter id="hero-moon-paint" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="9" />
            <feDisplacementMap in="SourceGraphic" scale="4" />
            <feGaussianBlur stdDeviation="0.7" />
          </filter>
          <filter id="hero-wisp-soft" x="-10%" y="-40%" width="120%" height="180%">
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
          <filter id="hero-moon-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
        </defs>
        <g filter="url(#hero-moon-paint)">
          <path d={DISC_PATH} fill="url(#hero-moon-fill)" />
          <g fill="#a4acca" opacity="0.5" filter="url(#hero-moon-soft)">
            <path d="M84 66C97 60 110 68 106 80C102 91 84 92 78 82C74 75 77 69 84 66Z" />
            <path d="M121 88C131 84 142 92 139 103C135 112 121 110 117 101C115 95 116 90 121 88Z" />
            <path d="M66 102C74 98 82 104 80 112C77 119 66 118 63 111C61 107 62 104 66 102Z" />
            <path d="M98 114C107 111 115 117 112 125C108 132 97 130 94 123C93 119 94 116 98 114Z" />
          </g>
          <path
            d="M20 137C44 127 60 136 82 130C102 125 116 135 140 131C122 144 98 140 78 146C56 151 40 142 20 137Z"
            fill="#54629f"
            opacity="0.7"
            filter="url(#hero-wisp-soft)"
          />
          <path
            d="M102 151C122 143 144 149 180 142C162 154 130 159 102 151Z"
            fill="#5f6ca8"
            opacity="0.6"
            filter="url(#hero-wisp-soft)"
          />
        </g>
      </svg>
    </div>
  );
}
