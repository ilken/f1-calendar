import type { Circuit } from '@/data/stats';

export function TrackMap({ circuit }: { circuit: Circuit }) {
  return (
    <svg
      viewBox="0 0 500 500"
      className="mx-auto max-h-[28rem] w-full"
      role="img"
      aria-label={`Track map of ${circuit.name}`}
    >
      <path d={circuit.path} className="track-base" />
      <path d={circuit.path} pathLength={1} className="track-line" />
    </svg>
  );
}
