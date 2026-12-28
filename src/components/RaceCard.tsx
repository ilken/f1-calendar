import Image from 'next/image';
import Link from 'next/link';
import { AddRaceToCalendarButton } from '@/components/AddToCalendar';
import { SessionTimes } from '@/components/SessionTimes';
import { BASE_PATH } from '@/config/site.config';
import type { Race } from '@/data/calendar.data';

export type RaceStatus = 'upcoming' | 'live' | 'finished';
export type RaceWinner = { name: string; flag: string; href: string | null };

const BADGE = 'rounded-full border px-2 py-0.5 text-xs font-bold';

type RaceCardProps = { race: Race; status: RaceStatus; isNext: boolean; winner?: RaceWinner };

export function RaceCard({ race, status, isNext, winner }: RaceCardProps) {
  const finished = status === 'finished';

  return (
    <article
      className={`card flex flex-col rounded-lg p-5 hover:border-primary ${
        finished && !winner ? 'race-finished' : ''
      } ${isNext ? 'next-race-card' : ''}`}
    >
      <div className="mb-3 flex min-h-10 items-start justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-400" aria-label={`Round ${race.round}`}>
            #{race.round}
          </span>
          {status === 'live' && (
            <span className={`${BADGE} animate-pulse border-primary text-primary`}>● LIVE</span>
          )}
          {finished && !winner && (
            <span className={`${BADGE} border-gray-700 text-gray-400`}>🏁 Finished</span>
          )}
          {race.sprint && <span className={`${BADGE} border-accent text-accent`}>⚡ SPRINT</span>}
        </div>
        <span className="text-4xl leading-none" aria-hidden="true">
          {race.countryFlag}
        </span>
      </div>

      <h2 className="mb-1 text-2xl font-black leading-tight">
        <Link href={`/circuits/${race.circuitId}/`} className="card-link">
          {race.name}
        </Link>
      </h2>
      <p className="mb-4 text-sm text-gray-400">
        {race.circuit} · {race.location}
      </p>

      <div className="relative mb-4 h-44">
        <Image
          src={`${BASE_PATH}/circuits/${race.circuitId}.svg`}
          alt={`${race.circuit} track map`}
          fill
          className="object-contain"
          priority={race.round <= 3}
        />
      </div>

      <div className="mt-auto space-y-3 border-t border-white/10 pt-4">
        {winner && (
          <p className="font-bold">
            <span aria-hidden="true">🏆 {winner.flag}</span>{' '}
            {winner.href ? (
              <Link href={winner.href} className="relative z-10 hover:text-accent">
                {winner.name}
              </Link>
            ) : (
              winner.name
            )}
          </p>
        )}
        <SessionTimes race={race} />
        {race.note && <p className="text-xs text-accent">{race.note}</p>}
        {!winner && !finished && <AddRaceToCalendarButton race={race} />}
      </div>
    </article>
  );
}
