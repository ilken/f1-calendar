'use client';

import { useState } from 'react';
import type { DriverForm, FormAxis } from '@/data/form';

export type FormRow = DriverForm & { name: string; flag: string };

const AXES: { key: FormAxis; label: string; fact: (row: FormRow) => string }[] = [
  { key: 'race', label: 'Race', fact: ({ facts }) => average(facts.race) },
  {
    key: 'gains',
    label: 'Gains',
    fact: ({ facts }) =>
      facts.gains === null ? 'No finish' : `${facts.gains > 0 ? '+' : ''}${facts.gains} places`,
  },
  {
    key: 'finishing',
    label: 'Finishing',
    fact: ({ starts, finishes }) => `${finishes} of ${starts}`,
  },
  {
    key: 'pitStops',
    label: 'Pit stops',
    fact: ({ facts }) => (facts.pitStops === null ? 'No data' : `${facts.pitStops}s lost`),
  },
  { key: 'practice', label: 'Practice', fact: ({ facts }) => average(facts.practice) },
  { key: 'qualifying', label: 'Qualifying', fact: ({ facts }) => average(facts.qualifying) },
];
const average = (position: number | null) => (position === null ? 'No data' : `Avg P${position}`);

const COLORS = ['#c98500', '#3987e5'];
const CENTER = { x: 220, y: 180 };
const RADIUS = 130;
const RINGS = [25, 50, 75, 100];

const point = (index: number, value: number) => {
  const angle = (Math.PI * 2 * index) / AXES.length - Math.PI / 2;
  const distance = (RADIUS * value) / 100;
  return {
    x: Number((CENTER.x + Math.cos(angle) * distance).toFixed(1)),
    y: Number((CENTER.y + Math.sin(angle) * distance).toFixed(1)),
  };
};
const outline = (value: (axis: FormAxis) => number) =>
  AXES.map(({ key }, index) => {
    const { x, y } = point(index, value(key));
    return `${x},${y}`;
  }).join(' ');

function Hexagon({ slots }: { slots: (FormRow | null)[] }) {
  const names = slots.flatMap((row) => (row ? [row.name] : []));
  return (
    <svg
      viewBox="0 0 440 360"
      className="mx-auto w-full max-w-lg"
      role="img"
      aria-label={`Hexagon of six scores for ${names.join(' and ')}. The table below has the numbers.`}
    >
      {RINGS.map((ring) => (
        <polygon
          key={ring}
          points={outline(() => ring)}
          fill="none"
          stroke="#fff"
          strokeOpacity={ring === 100 ? 0.4 : 0.15}
        />
      ))}
      {AXES.map(({ key, label }, index) => {
        const edge = point(index, 100);
        const text = point(index, 113);
        const side = Math.sign(Math.round(text.x - CENTER.x));
        return (
          <g key={key}>
            <line
              x1={CENTER.x}
              y1={CENTER.y}
              x2={edge.x}
              y2={edge.y}
              stroke="#fff"
              strokeOpacity={0.15}
            />
            <text
              x={text.x}
              y={text.y}
              textAnchor={side < 0 ? 'end' : side > 0 ? 'start' : 'middle'}
              dominantBaseline="middle"
              className="fill-gray-200 text-[16px] font-bold"
            >
              {label}
            </text>
          </g>
        );
      })}
      {slots.map(
        (row, slot) =>
          row && (
            <g key={row.id}>
              <polygon
                points={outline((axis) => row.scores[axis] ?? 0)}
                fill={COLORS[slot]}
                fillOpacity={0.22}
                stroke={COLORS[slot]}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              {AXES.map(({ key, label, fact }, index) => {
                const { x, y } = point(index, row.scores[key] ?? 0);
                return (
                  <g key={key}>
                    <circle
                      cx={x}
                      cy={y}
                      r={5}
                      fill={COLORS[slot]}
                      stroke="#0b0b10"
                      strokeWidth={2}
                    />
                    <circle cx={x} cy={y} r={14} fill="transparent">
                      <title>{`${row.name}, ${label}: ${row.scores[key] ?? '–'} (${fact(row)})`}</title>
                    </circle>
                  </g>
                );
              })}
            </g>
          )
      )}
    </svg>
  );
}

export function CircuitForm({ rows }: { rows: FormRow[] }) {
  const [picked, setPicked] = useState<(string | null)[]>([rows[0].id, rows[1]?.id ?? null]);
  const slots = picked.map((id) => rows.find((row) => row.id === id) ?? null);

  const toggle = (id: string) =>
    setPicked(([first, second]) => {
      if (id === first) return second ? [null, second] : [first, second];
      if (id === second) return first ? [first, null] : [first, second];
      return first ? [first, id] : [id, second];
    });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="self-start lg:sticky lg:top-20">
        <div className="card rounded-lg p-5">
          <Hexagon slots={slots} />
          <table className="mt-4 w-full text-left">
            <caption className="sr-only">Scores out of 100 and the averages behind them</caption>
            <thead>
              <tr className="border-b border-white/15 align-bottom">
                <th scope="col" className="py-2 text-sm text-gray-400">
                  Out of 100
                </th>
                {slots.map(
                  (row, slot) =>
                    row && (
                      <th key={row.id} scope="col" className="py-2 pl-3 text-right">
                        <span
                          aria-hidden="true"
                          className="mr-2 inline-block h-3 w-3 rounded-full"
                          style={{ background: COLORS[slot] }}
                        />
                        {row.name}
                      </th>
                    )
                )}
              </tr>
            </thead>
            <tbody>
              {AXES.map(({ key, label, fact }) => (
                <tr key={key} className="border-b border-white/5 last:border-0">
                  <th scope="row" className="py-2 font-normal text-gray-300">
                    {label}
                  </th>
                  {slots.map(
                    (row) =>
                      row && (
                        <td key={row.id} className="py-2 pl-3 text-right tabular-nums">
                          <span className="block text-sm text-gray-400 sm:mr-3 sm:inline">
                            {fact(row)}
                          </span>
                          <span className="font-bold">{row.scores[key] ?? '–'}</span>
                        </td>
                      )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card rounded-lg p-5">
        <p className="mb-3 text-gray-300">Pick two drivers to compare.</p>
        <ol>
          {rows.map((row, index) => {
            const slot = picked.indexOf(row.id);
            return (
              <li key={row.id}>
                {!row.ranked && rows[index - 1]?.ranked && (
                  <p className="mt-3 border-t border-white/15 pb-1 pt-3 text-sm text-gray-400">
                    Too few races here to rank
                  </p>
                )}
                <button
                  type="button"
                  aria-pressed={slot >= 0}
                  onClick={() => toggle(row.id)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded px-2 text-left hover:bg-white/10 ${
                    slot >= 0 ? 'bg-white/10' : ''
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full border border-white/30"
                    style={slot >= 0 ? { background: COLORS[slot] } : undefined}
                  />
                  <span className="w-6 shrink-0 text-right tabular-nums text-gray-400">
                    {row.ranked ? index + 1 : ''}
                  </span>
                  <span className="grow font-bold">
                    <span aria-hidden="true">{row.flag}</span> {row.name}
                  </span>
                  <span className="whitespace-nowrap text-sm text-gray-400">
                    {row.starts} {row.starts === 1 ? 'race' : 'races'}
                  </span>
                  <span className="w-8 text-right text-lg font-black tabular-nums">
                    {row.score}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
