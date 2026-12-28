import type { GridTeam } from '@/data/stats';

const TYRE = '#0b0b0e';
const WHEELS = [66, 250];

export function TeamCar({ team, className }: { team: GridTeam; className?: string }) {
  const body = team.body ?? team.color;

  return (
    <svg
      viewBox="0 0 326 92"
      className={className}
      role="img"
      aria-label={`Drawing of a ${team.name} car in team colours`}
    >
      <ellipse cx="160" cy="84" rx="150" ry="4" fill="#000" opacity="0.45" />
      <path d="M40 74 L96 66 H214 L232 74 V78 H52 Z" fill="#17181c" />
      <path d="M36 50 L50 50 L54 68 L42 68 Z" fill={team.trim} />
      <path
        d="M34 58 C64 48 96 32 130 21 L141 15 H156 L161 24 L168 37 L206 39 C236 43 266 53 300 67 L306 73 L270 74 L230 68 L214 74 H92 L74 66 Z"
        fill={body}
      />
      <path d="M58 50 C86 39 110 29 138 19 L144 32 C116 36 90 45 70 56 Z" fill={team.color} />
      <path d="M208 42 C238 46 266 55 298 68 L268 66 C248 59 228 52 206 49 Z" fill={team.color} />
      <path d="M104 52 C126 43 166 43 192 50 L210 67 C174 73 126 72 96 66 Z" fill={team.trim} />
      <path d="M178 51 L192 50 L206 63 L188 66 Z" fill="#060608" />
      <path d="M143 18 H155 L158 24 H146 Z" fill="#060608" />
      <path d="M180 38 a8 8 0 0 1 16 0 Z" fill={team.color} />
      <path d="M187 34 h9 v4 h-9 Z" fill="#060608" />
      <path
        d="M165 35 C174 22 194 21 214 41"
        fill="none"
        stroke="#17181c"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M10 16 H42 L46 52 H16 Z" fill={body} />
      <path d="M10 16 H42 L43 23 H11 Z" fill={team.color} />
      <path d="M276 72 L318 74 V80 L282 80 Z" fill={team.trim} />
      <path d="M306 62 L320 66 V81 H304 Z" fill={body} />
      {WHEELS.map((x) => (
        <g key={x}>
          <circle cx={x} cy="64" r="20" fill={TYRE} />
          <circle cx={x} cy="64" r="15.5" fill="none" stroke={team.color} strokeWidth="1.5" />
          <circle cx={x} cy="64" r="12" fill="#2a2c33" />
          <circle cx={x} cy="64" r="3" fill="#8b8f99" />
        </g>
      ))}
    </svg>
  );
}
