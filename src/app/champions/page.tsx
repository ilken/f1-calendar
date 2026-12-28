import type { Metadata } from 'next';
import { DataTable, DriverName, PageHeader, Section, TeamName, TeamNames } from '@/components/ui';
import { CHAMPIONS } from '@/data/stats';

const FIRST_YEAR = CHAMPIONS.seasons[CHAMPIONS.seasons.length - 1].year;

export const metadata: Metadata = {
  title: 'World champions',
  description: `Every Formula 1 world champion since ${FIRST_YEAR}, by number of titles and by season.`,
};

const COLUMNS = [
  { label: 'Season' },
  { label: 'Champion' },
  { label: 'Team' },
  { label: 'Wins', numeric: true },
  { label: 'Points', numeric: true },
  { label: 'Team title' },
];

function TitleCount({ count }: { count: number }) {
  return (
    <span
      className="w-14 shrink-0 text-5xl font-black tabular-nums leading-none text-accent"
      aria-label={`${count} ${count === 1 ? 'title' : 'titles'}`}
    >
      {count}
    </span>
  );
}

export default function ChampionsPage() {
  return (
    <>
      <PageHeader title="World champions">
        {CHAMPIONS.drivers.length} drivers have won the {CHAMPIONS.seasons.length} championships
        since {FIRST_YEAR}. A red dot means still racing.
      </PageHeader>

      <Section title="Drivers by titles" id="drivers">
        <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {CHAMPIONS.drivers.map((driver) => (
            <li key={driver.id} className="card flex gap-3 rounded-lg p-4">
              <TitleCount count={driver.titles.length} />
              <div>
                <p className="text-lg font-bold">
                  <DriverName driver={driver} />
                  {driver.active && <ActiveMark />}
                </p>
                <p className="text-sm text-gray-400">
                  {driver.titles.map(({ year }) => year).join(', ')}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Teams by titles" id="teams">
        <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {CHAMPIONS.teams.map((team) => (
            <li key={team.id} className="card flex gap-3 rounded-lg p-4">
              <TitleCount count={team.years.length} />
              <div>
                <p className="text-lg font-bold">
                  <TeamName team={team} />
                  {team.active && <ActiveMark />}
                </p>
                <p className="text-sm text-gray-400">{team.years.join(', ')}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Season by season" id="seasons">
        <DataTable
          caption="World champions by season"
          columns={COLUMNS}
          rows={CHAMPIONS.seasons.map((season) => ({
            key: String(season.year),
            id: String(season.year),
            cells: [
              season.year,
              <DriverName key="driver" driver={season.driver} />,
              <TeamNames key="teams" teams={season.teams} />,
              season.wins,
              season.points,
              season.constructor ? <TeamName key="title" team={season.constructor} /> : 'No award',
            ],
          }))}
        />
        <p className="mt-3 text-sm text-gray-400">The team title was first awarded in 1958.</p>
      </Section>
    </>
  );
}

function ActiveMark() {
  return (
    <span className="ml-2 text-primary" role="img" aria-label="still racing">
      ●
    </span>
  );
}
