'use client';

import { CALENDAR_DATA, Race, SEASON } from '@/data/calendar.data';
import { buildRaceIcs, buildSeasonIcs, downloadIcs } from '@/lib/ics';

export function AddRaceToCalendarButton({ race }: { race: Race }) {
  return (
    <button
      type="button"
      className="relative z-10 rounded-full border border-gray-700 px-3 py-1 text-xs font-bold text-gray-400 transition-colors hover:border-accent hover:text-accent"
      aria-label={`Add ${race.grandPrix} to your calendar`}
      onClick={() => downloadIcs(`f1-${SEASON}-${race.slug}.ics`, buildRaceIcs(race))}
    >
      📅 Add to calendar
    </button>
  );
}

export function AddSeasonToCalendarButton() {
  return (
    <button
      type="button"
      className="rounded-full border border-gray-700 px-4 py-2 text-sm font-bold text-gray-400 transition-colors hover:border-accent hover:text-accent"
      onClick={() => downloadIcs(`f1-${SEASON}-season.ics`, buildSeasonIcs(CALENDAR_DATA))}
    >
      📅 Download full {SEASON} season (.ics)
    </button>
  );
}
