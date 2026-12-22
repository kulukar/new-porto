type Stage = "wireframe" | "first-lines";

const LIGHT_PENCIL = "#8b8f99";

function Wireframe() {
  return (
    <>
      <path d="M26 40H454V296H26ZM26 74H454M120 74V296" />
      <circle cx="46" cy="57" r="7" />
      <path d="M64 57H104M392 57H436" />
      <path
        d="M42 100H102M42 124H94M42 148H100M42 172H88"
        stroke={LIGHT_PENCIL}
        strokeWidth="4"
      />
      <path d="M140 94H296V182H140ZL296 182M296 94 140 182" />
      <path d="M316 94H436V130H316ZM316 146H436V182H316ZM328 112H380M328 164H396" />
      <path d="M140 200H436V280H140Z" />
      <path
        d="M156 268V244M184 268V226M212 268V250M240 268V216M268 268V236M296 268V222"
        stroke="#a9acb4"
        strokeWidth="11"
      />
      <path d="M330 262Q352 224 372 244T420 218" />
    </>
  );
}

function FirstLines() {
  return (
    <>
      <path
        d="M26 40H454V296H26ZM160 40V296M26 118H454M26 208H454"
        stroke="#8fb0cf"
        strokeWidth="1.4"
        strokeDasharray="6 7"
      />
      <path d="M34 48H446V104H34Z" />
      <circle cx="60" cy="76" r="13" />
      <path d="M86 70H190M86 84H150" />
      <path d="M34 128H146V200H34ZL146 200M146 128 34 200" />
      <path d="M172 128H440V200H172ZM34 222H146V284H34ZM172 222H440V288H172Z" />
      <path d="M190 148H300M190 166H262" stroke={LIGHT_PENCIL} strokeWidth="4" />
    </>
  );
}

/** A sheet of paper with a screen that is still being worked out in pencil. */
export function WireframeSheet({ stage }: { stage: Stage }) {
  const wobble = `pencil-${stage}`;
  const paper = `paper-${stage}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 320"
      className="work-shot-phones block w-full"
    >
      <defs>
        <filter id={wobble} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="5" />
        </filter>
        <linearGradient id={paper} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbf6e9" />
          <stop offset="1" stopColor="#ece2cb" />
        </linearGradient>
      </defs>
      <path
        d="M2 3 478 1 479 296Q470 300 452 318L3 319Z"
        fill={`url(#${paper})`}
      />
      <path
        d="M452 318Q458 300 479 296 470 294 455 298 455 308 452 318Z"
        fill="#d6c9ab"
      />
      <g
        filter={`url(#${wobble})`}
        fill="none"
        stroke="#4a4f5c"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {stage === "wireframe" ? <Wireframe /> : <FirstLines />}
      </g>
    </svg>
  );
}
