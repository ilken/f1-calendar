'use client';

import { useEffect, useState } from 'react';
import { RaceCard, type RaceStatus, type RaceWinner } from '@/components/RaceCard';
import { CALENDAR_DATA, type Race } from '@/data/calendar.data';
import { getNextRace, isRaceFinished, isRaceLive } from '@/lib/season';

type RaceCalendarProps = { races?: Race[]; winners?: Record<number, RaceWinner> };

function statusOf(race: Race, now: Date | null): RaceStatus {
  if (!now) return 'upcoming';
  if (isRaceLive(race, now)) return 'live';
  return isRaceFinished(race, now) ? 'finished' : 'upcoming';
}

export function RaceCalendar({ races = CALENDAR_DATA, winners = {} }: RaceCalendarProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

  const nextRace = now ? getNextRace(now, races) : undefined;

  return (
    <section aria-label="Race Calendar" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {races.map((race) => (
        <RaceCard
          key={race.round}
          race={race}
          status={statusOf(race, now)}
          isNext={nextRace?.round === race.round}
          winner={winners[race.round]}
        />
      ))}
    </section>
  );
}
