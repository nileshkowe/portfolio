import { projects } from "@/lib/studioContent";

type StudioProject = (typeof projects)[number];

const orbitPoints = [
  { x: 300, y: 54 },
  { x: 468, y: 112 },
  { x: 468, y: 246 },
  { x: 300, y: 306 },
  { x: 132, y: 246 },
  { x: 132, y: 112 },
];

function safeSvgId(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-");
}

/** A project-specific technology constellation built from the real stack. */
export default function WorkVisual({
  project,
  className = "",
}: {
  project: StudioProject;
  className?: string;
}) {
  const tech = project.technologies.slice(0, 6);
  const id = safeSvgId(project.id);
  const variation = [...project.id].reduce((total, character) => total + character.charCodeAt(0), 0);
  const rotation = variation % 6;
  const points = orbitPoints.map((_, index) => orbitPoints[(index + rotation) % orbitPoints.length]);

  return (
    <div className={`work-visual ${className}`} aria-hidden="true">
      <svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id={`grid-${id}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#8b887e" strokeOpacity=".15" strokeWidth=".7" />
          </pattern>
          <linearGradient id={`wash-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e9e5da" />
            <stop offset="1" stopColor="#d9d4c8" />
          </linearGradient>
        </defs>
        <rect width="600" height="360" fill={`url(#wash-${id})`} />
        <rect width="600" height="360" fill={`url(#grid-${id})`} />
        <path d="M24 40h84M24 40v42M576 320h-84M576 320v-42" fill="none" stroke="#f05a28" strokeWidth="2" />
        <text x="34" y="28" className="work-visual__label">SYSTEM SIGNAL / {project.year}</text>
        <text x="566" y="338" textAnchor="end" className="work-visual__label">{String(project.technologies.length).padStart(2, "0")} TOOLS IN ORBIT</text>

        <g fill="none" stroke="#9b978c" strokeWidth="1">
          {tech.map((name, index) => {
            const point = points[index];
            return <path key={`${name}-line`} d={`M300 180 Q ${(point.x + 300) / 2} ${(point.y + 180) / 2 - 16} ${point.x} ${point.y}`} strokeDasharray={index % 2 === 0 ? "0" : "3 5"} />;
          })}
          <circle cx="300" cy="180" r="96" strokeOpacity=".38" />
          <circle cx="300" cy="180" r="122" strokeOpacity=".2" strokeDasharray="2 6" />
        </g>

        <g>
          <circle cx="300" cy="180" r="60" fill="#262622" />
          <circle cx="300" cy="180" r="48" fill="none" stroke="#f05a28" strokeWidth="1.5" />
          <circle cx="300" cy="180" r="4" fill="#f05a28" />
          <text x="300" y="172" textAnchor="middle" className="work-visual__core">{project.category.toUpperCase()}</text>
          <text x="300" y="191" textAnchor="middle" className="work-visual__micro">PROJECT / {project.status.toUpperCase()}</text>
        </g>

        {tech.map((name, index) => {
          const point = points[index];
          const label = name.length > 16 ? `${name.slice(0, 14)}…` : name;
          return (
            <g key={`${name}-node`}>
              <circle cx={point.x} cy={point.y} r="5" fill="#f05a28" />
              <circle cx={point.x} cy={point.y} r="10" fill="none" stroke="#f05a28" strokeOpacity=".45" />
              <rect x={point.x - 52} y={point.y - 17} width="104" height="34" rx="2" fill="#f3f0e8" stroke="#969186" />
              <text x={point.x} y={point.y + 4} textAnchor="middle" className="work-visual__tech">{label}</text>
            </g>
          );
        })}
      </svg>
      <span className="work-visual__index">{project.id.replaceAll("-", " / ").toUpperCase()}</span>
    </div>
  );
}
