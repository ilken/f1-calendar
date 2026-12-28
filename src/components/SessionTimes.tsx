'use client';

import { formatInTimeZone } from 'date-fns-tz';
import { useAtomValue } from 'jotai';
import { timezoneAtom } from '@/atoms/timezone';
import type { Race } from '@/data/calendar.data';

export function SessionTimes({ race }: { race: Race }) {
  const timezone = useAtomValue(timezoneAtom);
  const sessions = [
    { label: 'Sprint', date: race.sprint },
    { label: 'Qualifying', date: race.qualifying },
    { label: 'Race', date: race.date },
  ].filter((session): session is { label: string; date: string } => session.date !== null);

  return (
    <dl className="space-y-1">
      {sessions.map(({ label, date }) => {
        const isRace = label === 'Race';
        return (
          <div
            key={label}
            className={`flex items-baseline justify-between gap-4 ${
              isRace ? 'text-lg font-bold text-primary' : 'text-sm text-gray-300'
            }`}
          >
            <dt>{label}</dt>
            <dd className="tabular-nums">
              <time dateTime={date}>
                {formatInTimeZone(
                  date,
                  timezone,
                  isRace ? 'EEE d MMM yyyy, HH:mm' : 'EEE d MMM, HH:mm'
                )}
              </time>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
