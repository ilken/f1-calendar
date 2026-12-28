import Link from 'next/link';
import { AddSeasonToCalendarButton } from '@/components/AddToCalendar';
import { RaceCalendar } from '@/components/RaceCalendar';
import { RaceCountdown } from '@/components/RaceCountdown';
import { SeasonProgress } from '@/components/SeasonProgress';
import { TimezoneSelector } from '@/components/TimezoneSelector';
import { PageHeader } from '@/components/ui';
import { CALENDAR_DATA, PAST_SEASONS, SEASON, TOTAL_ROUNDS } from '@/data/calendar.data';

const SPRINTS = CALENDAR_DATA.filter((race) => race.sprint).length;

export default function Home() {
  return (
    <>
      <PageHeader title={`F1 Schedule ${SEASON}`}>
        {TOTAL_ROUNDS} races and {SPRINTS} Sprints, from {CALENDAR_DATA[0].name} to{' '}
        {CALENDAR_DATA[TOTAL_ROUNDS - 1].name}. Every time is in your timezone.
      </PageHeader>

      <RaceCountdown />
      <SeasonProgress />
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <TimezoneSelector />
        <AddSeasonToCalendarButton />
      </div>
      <RaceCalendar />

      <p className="mt-10 text-center text-gray-300">
        Past seasons:{' '}
        {PAST_SEASONS.map(({ season }) => (
          <Link key={season} href={`/${season}/`} className="text-link font-bold">
            {season}
          </Link>
        ))}
      </p>
    </>
  );
}
