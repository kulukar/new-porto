import type { CaseStudyFlow } from "@/domain/portfolio";

const ROW = 78;
const WIDTH = 540;
/** Where the lines leave the roles and reach what the flow covers. */
const START = 190;
const END = 300;

/** Draws which roles share a flow. Every role is a row on the left. */
export function FlowDiagram({ flows }: { flows: readonly CaseStudyFlow[] }) {
  const roles = flows.flatMap((flow) => flow.roles);
  const getY = (role: string) => roles.indexOf(role) * ROW + ROW / 2;
  const height = roles.length * ROW;
  const label = flows
    .map(({ roles: group, covers }) => `${group.join(" and ")}: ${covers}`)
    .join(". ");

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${WIDTH} ${height}`}
      fill="none"
      className="case-flow h-auto w-full max-w-160 font-hand"
    >
      {flows.map(({ roles: group, covers }) => {
        const end = group.reduce((sum, role) => sum + getY(role), 0) / group.length;
        return (
          <g key={covers}>
            {group.map((role) => {
              const y = getY(role);
              const middle = (START + END) / 2;
              const path = `M${START - 40} ${y}C${middle} ${y} ${middle} ${end} ${END} ${end}`;
              return (
                <g key={role}>
                  <path d={path} stroke="#5a3a1c" strokeWidth="9" strokeLinecap="round" />
                  <path d={path} stroke="#dcb67a" strokeWidth="4.5" strokeDasharray="10 5" />
                  <text x="0" y={y + 9} fontSize="29" fill="currentColor">
                    {role}
                  </text>
                </g>
              );
            })}
            <circle cx={END} cy={end} r="9" fill="#dcb67a" stroke="#5a3a1c" strokeWidth="4" />
            <text x={END + 22} y={end + 9} fontSize="25" fill="currentColor">
              {covers}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
