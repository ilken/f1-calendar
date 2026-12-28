import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/ui';
import { SEASON } from '@/data/calendar.data';
import { DATA_AS_OF, getDriver, TEAMS } from '@/data/stats';

export const metadata: Metadata = {
  title: `${SEASON} drivers`,
  description: `All ${SEASON} F1 drivers with titles, wins, poles and career history.`,
};

export default function DriversPage() {
  return (
    <>
      <PageHeader title={`${SEASON} drivers`}>
        {TEAMS.length * 2} drivers, {TEAMS.length} teams. Career numbers run {DATA_AS_OF}.
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-2">
        {TEAMS.map((team) => (
          <section
            key={team.id}
            className="card rounded-lg p-5"
            style={{ borderTop: `4px solid ${team.color}` }}
          >
            <h2 className="mb-3 text-gray-300">
              <Link href={`/teams/${team.id}/`} className="hover:text-white">
                {team.name}
              </Link>
            </h2>
            <ul className="space-y-1">
              {team.drivers.map((id) => {
                const driver = getDriver(id);
                if (!driver) return null;
                return (
                  <li key={id}>
                    <Link
                      href={`/drivers/${id}/`}
                      className="group -mx-2 flex items-center gap-4 rounded-md px-2 py-2 hover:bg-white/10"
                    >
                      <span
                        className="w-12 text-3xl font-black tabular-nums"
                        style={{ color: team.color }}
                      >
                        {driver.number}
                      </span>
                      <span className="flex-1">
                        <span className="block text-xl font-bold">{driver.name}</span>
                        <span className="block text-sm text-gray-400">
                          {driver.flag} {driver.stats.wins} wins from {driver.stats.starts} starts
                        </span>
                      </span>
                      {driver.titles.length > 0 && (
                        <span className="text-right font-black text-accent">
                          {driver.titles.length}× champion
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
