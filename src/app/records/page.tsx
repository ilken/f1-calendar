import type { Metadata } from 'next';
import { DriverName, PageHeader, Section, TeamName } from '@/components/ui';
import { DATA_AS_OF, RECORDS, type Ranking } from '@/data/stats';
import { slugify } from '@/lib/slugify';

export const metadata: Metadata = {
  title: 'All-time records',
  description: 'Formula 1 records: most titles, wins, poles, podiums, fastest laps and more.',
};

function RankingCard({ ranking, group }: { ranking: Ranking; group: 'drivers' | 'teams' }) {
  const best = ranking.rows[0].value;

  return (
    <section
      id={slugify(`${ranking.title} ${group}`)}
      className="card scroll-mt-24 rounded-lg p-5 target:border-accent"
    >
      <h3 className="mb-3 text-xl font-black">{ranking.title}</h3>
      <ol>
        {ranking.rows.map((row) => (
          <li key={row.id} className="py-1.5">
            <div className="flex items-baseline justify-between gap-4">
              <span>
                {row.flag ? (
                  <DriverName driver={{ id: row.id, name: row.name, flag: row.flag }} />
                ) : (
                  <TeamName team={row} />
                )}
              </span>
              <span className="font-black tabular-nums">{row.value}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-white/10" aria-hidden="true">
              <div
                className={`h-full rounded-full ${row.active ? 'bg-primary' : 'bg-gray-400'}`}
                style={{ width: `${(row.value / best) * 100}%` }}
              />
            </div>
            {row.active && <span className="sr-only">Still racing</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function RecordsPage() {
  return (
    <>
      <PageHeader title="All-time records">
        Every race since 1950, {DATA_AS_OF}. A red bar means still racing, so that number can grow.
      </PageHeader>

      <Section title="One-off records">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RECORDS.feats.map(({ title, value, driver, detail }) => (
            <li key={title} className="card rounded-lg p-4">
              <h3 className="text-sm text-gray-400">{title}</h3>
              <p className="my-1 text-xl font-black text-accent">{value}</p>
              <p className="font-bold">
                <DriverName driver={driver} />
              </p>
              <p className="text-sm text-gray-400">{detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Drivers">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {RECORDS.drivers.map((ranking) => (
            <RankingCard key={ranking.title} ranking={ranking} group="drivers" />
          ))}
        </div>
      </Section>

      <Section title="Teams">
        <div className="grid gap-4 md:grid-cols-2">
          {RECORDS.teams.map((ranking) => (
            <RankingCard key={ranking.title} ranking={ranking} group="teams" />
          ))}
        </div>
      </Section>
    </>
  );
}
