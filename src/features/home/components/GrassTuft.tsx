interface Blade {
  x: number;
  height: number;
  bend: number;
  width: number;
  color: string;
}

const VIEW_WIDTH = 353;
const VIEW_HEIGHT = 110;

const BLADES: readonly Blade[] = [
  { x: 16, height: 58, bend: -12, width: 11, color: "#6f9638" },
  { x: 24, height: 84, bend: 10, width: 12, color: "#86a845" },
  { x: 36, height: 52, bend: -8, width: 10, color: "#a9c16a" },
  { x: 50, height: 92, bend: 16, width: 12, color: "#5f8a2e" },
  { x: 66, height: 62, bend: -6, width: 11, color: "#94b453" },
  { x: 82, height: 76, bend: 12, width: 12, color: "#6f9638" },
  { x: 98, height: 46, bend: -10, width: 10, color: "#b6c97a" },
  { x: 114, height: 66, bend: 9, width: 11, color: "#7fa040" },
  { x: 130, height: 38, bend: 6, width: 9, color: "#a9c16a" },
  { x: 142, height: 58, bend: 10, width: 10, color: "#7fa040" },
  { x: 154, height: 40, bend: -7, width: 9, color: "#94b453" },
  { x: 167, height: 66, bend: -9, width: 11, color: "#6f9638" },
  { x: 180, height: 44, bend: 8, width: 9, color: "#a9c16a" },
  { x: 193, height: 60, bend: 11, width: 11, color: "#7fa040" },
  { x: 206, height: 36, bend: -6, width: 9, color: "#94b453" },
  { x: 224, height: 56, bend: 11, width: 11, color: "#6f9638" },
  { x: 242, height: 42, bend: -8, width: 10, color: "#b6c97a" },
  { x: 260, height: 64, bend: 12, width: 11, color: "#7fa040" },
  { x: 280, height: 46, bend: -6, width: 10, color: "#a9c16a" },
  { x: 300, height: 58, bend: 10, width: 11, color: "#5f8a2e" },
  { x: 320, height: 38, bend: -7, width: 9, color: "#94b453" },
  { x: 338, height: 52, bend: 8, width: 10, color: "#6f9638" },
];

function bladePath({ x, height, bend, width }: Blade) {
  const base = VIEW_HEIGHT;
  const left = x - width / 2;
  const right = x + width / 2;
  const tipX = x + bend;
  const tipY = base - height;
  return [
    `M${left} ${base}`,
    `Q${x - width / 4 + bend * 0.3} ${base - height * 0.55} ${tipX} ${tipY}`,
    `Q${x + width / 4 + bend * 0.3} ${base - height * 0.5} ${right} ${base}`,
    "Z",
  ].join(" ");
}

export function GrassTuft({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio="none"
      className={className}
      style={{
        maskImage: "linear-gradient(to top, transparent, black 16%)",
      }}
    >
      {BLADES.map((blade, index) => (
        <path
          key={blade.x}
          d={bladePath(blade)}
          fill={blade.color}
          className="hero-grass-blade"
          style={{ animationDelay: `${(index % 5) * -0.7}s` }}
        />
      ))}
    </svg>
  );
}
