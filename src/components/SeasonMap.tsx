'use client';

import Link from 'next/link';
import { useState } from 'react';
import worldMap from '@/data/world-map.json';

export type MapStop = {
  round: number;
  name: string;
  circuitId: string;
  latitude: number;
  longitude: number;
};

const VIEWS = { world: 'World', europe: 'Europe' } as const;
type View = keyof typeof VIEWS;
const MARKER_RADIUS: Record<View, number> = { world: 9, europe: 15 };

function project(stop: MapStop, view: View) {
  const { west, north, scale } = worldMap[view];
  return { x: (stop.longitude - west) * scale, y: (north - stop.latitude) * scale };
}

const LABEL_WIDTH = 110;
const LABEL_HEIGHT = 20;

type Point = { stop: MapStop; x: number; y: number };

function labelGoesLeft(point: Point, points: Point[], width: number) {
  const blocked = points.some(
    ({ x, y }) => x > point.x && x - point.x < LABEL_WIDTH && Math.abs(y - point.y) < LABEL_HEIGHT
  );
  return blocked || point.x + LABEL_WIDTH > width;
}

export function SeasonMap({ stops }: { stops: MapStop[] }) {
  const [view, setView] = useState<View>('world');
  const [active, setActive] = useState<MapStop | null>(null);
  const { width, height, path } = worldMap[view];
  const points = stops
    .map((stop) => ({ stop, ...project(stop, view) }))
    .filter(({ x, y }) => x >= 0 && x <= width && y >= 0 && y <= height);
  const radius = MARKER_RADIUS[view];

  return (
    <div className="card rounded-lg p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="min-h-6 text-gray-300" aria-live="polite">
          {active ? `Round ${active.round}: ${active.name}` : 'Pick a race to open its circuit'}
        </p>
        <div className="flex gap-2" role="group" aria-label="Map area">
          {(Object.keys(VIEWS) as View[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              onClick={() => setView(key)}
              className="pill"
            >
              {VIEWS[key]}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" aria-label="Map of the season">
        <path d={path} className="map-land" />
        {view === 'world' && (
          <polyline
            points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
            className="map-route"
          />
        )}
        {points.map(({ stop, x, y }) => (
          <Link
            key={stop.round}
            href={`/circuits/${stop.circuitId}/`}
            aria-label={`Round ${stop.round}: ${stop.name}`}
            className="map-stop"
            onMouseEnter={() => setActive(stop)}
            onFocus={() => setActive(stop)}
          >
            <circle cx={x} cy={y} r={radius} />
            {view === 'europe' && (
              <>
                <text x={x} y={y + 5} textAnchor="middle" className="map-round">
                  {stop.round}
                </text>
                <text
                  x={labelGoesLeft({ stop, x, y }, points, width) ? x - radius - 6 : x + radius + 6}
                  y={y + 6}
                  textAnchor={labelGoesLeft({ stop, x, y }, points, width) ? 'end' : 'start'}
                  className="map-name"
                >
                  {stop.name}
                </text>
              </>
            )}
          </Link>
        ))}
      </svg>
    </div>
  );
}
