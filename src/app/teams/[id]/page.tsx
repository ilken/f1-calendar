import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TeamCar } from '@/components/TeamCar';
import { DataTable, DriverName, FactList, Section, StatGrid } from '@/components/ui';
import { SEASON } from '@/data/calendar.data';
import { DATA_AS_OF, getDriver, getTeam, TEAMS } from '@/data/stats';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => TEAMS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const team = getTeam((await params).id);
  if (!team) return {};
  return {
    title: team.name,
    description: `${team.fullName}: drivers, ${team.titles.length} team titles, history and every car since ${team.firstSeason}.`,
  };
}

const COLUMNS = [
  { label: 'Season' },
  { label: 'Car' },
  { label: 'Position', numeric: true },
  { label: 'Points', numeric: true },
  { label: 'Wins', numeric: true },
  { label: 'Podiums', numeric: true },
];

export default async function TeamPage({ params }: Props) {
  const team = getTeam((await params).id);
  if (!team) notFound();

  const { stats } = team;
  const latest = team.seasons[0];
  const drivers = team.drivers.map(getDriver).filter((driver) => driver !== undefined);

  return (
    <>
      <header className="mb-10 grid items-center gap-6 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-lg text-gray-300">{team.fullName}</p>
          <h1
            className="border-l-8 pl-4 text-4xl font-black tracking-tight lg:text-6xl"
            style={{ borderColor: team.color }}
          >
            {team.name}
          </h1>
        </div>
        <TeamCar team={team} className="w-full" />
      </header>

      <Section title={`Career ${DATA_AS_OF}`}>
        <StatGrid
          stats={[
            { label: 'Team titles', value: team.titles.length },
            { label: 'Wins', value: stats.wins },
            { label: 'Podiums', value: stats.podiums },
            { label: 'Poles', value: stats.poles },
            { label: 'Fastest laps', value: stats.fastestLaps },
            { label: 'One-twos', value: stats.oneTwos },
          ]}
        />
      </Section>

      <Section title="The team">
        <FactList
          facts={[
            {
              label: `${SEASON} drivers`,
              value: drivers.map((driver) => (
                <span key={driver.id} className="block">
                  <DriverName driver={driver} />
                </span>
              )),
            },
            { label: 'Base', value: team.base },
            { label: 'First season', value: team.firstSeason ?? SEASON },
            ...(latest
              ? [
                  {
                    label: `${latest.year} car`,
                    value: `${latest.cars.join(', ')}, ${team.engine} engine`,
                  },
                ]
              : []),
            ...(team.titles.length > 0
              ? [{ label: 'Team titles', value: team.titles.join(', ') }]
              : []),
          ]}
        />
      </Section>

      {team.lineage.length > 1 && (
        <Section title="Same team, earlier names">
          <ol className="flex flex-wrap gap-2">
            {team.lineage.map(({ id, name, from, to }) => (
              <li key={`${id}-${from}`} className="card rounded-lg px-4 py-3">
                <span className="block font-bold">{name}</span>
                <span className="text-sm text-gray-400">
                  {from} to {to ?? 'now'}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-gray-400">
            The numbers on this page count only the {team.name} name.
          </p>
        </Section>
      )}

      {team.driverTitles.length > 0 && (
        <Section title="Drivers who won the title here">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {team.driverTitles.map(({ year, driver }) => (
              <li key={year} className="card flex gap-4 rounded-lg px-4 py-3">
                <span className="font-black tabular-nums text-accent">{year}</span>
                <DriverName driver={driver} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Every car">
        <DataTable
          caption={`${team.name} cars and results by season`}
          columns={COLUMNS}
          rows={team.seasons.map((season) => ({
            key: String(season.year),
            highlight: team.titles.includes(season.year),
            cells: [
              season.year,
              season.cars.join(', '),
              season.position ?? '–',
              season.points,
              season.wins,
              season.podiums,
            ],
          }))}
        />
      </Section>
    </>
  );
}
