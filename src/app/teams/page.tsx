import type { Metadata } from 'next';
import Link from 'next/link';
import { TeamCar } from '@/components/TeamCar';
import { PageHeader } from '@/components/ui';
import { SEASON } from '@/data/calendar.data';
import { getDriver, TEAMS_BY_TITLES } from '@/data/stats';

export const metadata: Metadata = {
  title: `${SEASON} teams`,
  description: `All ${SEASON} F1 teams with their cars, drivers, titles and history.`,
};

export default function TeamsPage() {
  return (
    <>
      <PageHeader title={`${SEASON} teams`}>
        {TEAMS_BY_TITLES.length} teams, most titles first, each with its history and every car it
        has raced.
      </PageHeader>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {TEAMS_BY_TITLES.map((team) => (
          <li
            key={team.id}
            className="card rounded-lg p-5"
            style={{ borderTop: `4px solid ${team.color}` }}
          >
            <TeamCar team={team} className="mb-4 w-full" />
            <h2 className="text-2xl font-black">
              <Link href={`/teams/${team.id}/`} className="card-link">
                {team.name}
              </Link>
            </h2>
            <p className="text-gray-300">
              {team.drivers.map((id) => getDriver(id)?.name).join(' and ')}
            </p>
            <p className="mt-2 text-sm text-gray-400">
              {team.titles.length > 0
                ? `${team.titles.length} team titles, ${team.stats.wins} wins`
                : `${team.stats.wins} ${team.stats.wins === 1 ? 'win' : 'wins'}${team.lineage.length > 1 ? ' under this name' : ''}`}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
