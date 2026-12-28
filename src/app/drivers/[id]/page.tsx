import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DataTable, FactList, Section, StatGrid, TeamNames } from '@/components/ui';
import { DATA_AS_OF, DRIVERS, getDriver, teamOf } from '@/data/stats';
import { formatDay } from '@/lib/formatDay';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => DRIVERS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const driver = getDriver((await params).id);
  if (!driver) return {};
  return {
    title: driver.name,
    description: `${driver.name}: ${driver.titles.length} F1 titles, ${driver.stats.wins} wins, ${driver.stats.poles} poles and every season.`,
  };
}

const COLUMNS = [
  { label: 'Season' },
  { label: 'Team' },
  { label: 'Position', numeric: true },
  { label: 'Points', numeric: true },
  { label: 'Starts', numeric: true },
  { label: 'Wins', numeric: true },
  { label: 'Podiums', numeric: true },
  { label: 'Poles', numeric: true },
];

export default async function DriverPage({ params }: Props) {
  const driver = getDriver((await params).id);
  if (!driver) notFound();

  const team = teamOf(driver.id);
  const { stats } = driver;
  const facts = [
    { label: 'Born', value: `${formatDay(driver.born)}, ${driver.birthplace}` },
    ...(driver.died ? [{ label: 'Died', value: formatDay(driver.died) }] : []),
    ...(driver.firstRace ? [{ label: 'First race', value: driver.firstRace }] : []),
    ...(driver.firstWin ? [{ label: 'First win', value: driver.firstWin }] : []),
    ...(driver.lastWin
      ? [{ label: driver.active ? 'Latest win' : 'Last win', value: driver.lastWin }]
      : []),
  ];

  return (
    <>
      <header className="mb-10 flex items-end justify-between gap-6">
        <div>
          <p className="mb-2 text-lg text-gray-300">
            {driver.flag} {driver.country}
            {team && (
              <>
                {' · '}
                <Link href={`/teams/${team.id}/`} className="text-link">
                  {team.name}
                </Link>
              </>
            )}
          </p>
          <h1 className="text-4xl font-black tracking-tight lg:text-6xl">{driver.name}</h1>
          {driver.titles.length > 0 && (
            <p className="mt-3 text-xl font-bold text-accent">
              {driver.titles.length}× world champion: {driver.titles.join(', ')}
            </p>
          )}
        </div>
        {team && driver.number && (
          <p
            className="text-7xl font-black leading-none lg:text-9xl"
            style={{ color: team.color }}
            aria-label={`Car number ${driver.number}`}
          >
            {driver.number}
          </p>
        )}
      </header>

      <Section title={driver.active ? `Career ${DATA_AS_OF}` : 'Career'}>
        <StatGrid
          stats={[
            { label: 'Starts', value: stats.starts },
            { label: 'Wins', value: stats.wins },
            { label: 'Podiums', value: stats.podiums },
            { label: 'Poles', value: stats.poles },
            { label: 'Fastest laps', value: stats.fastestLaps },
            { label: 'Points', value: stats.points },
          ]}
        />
      </Section>

      <Section title="Milestones">
        <FactList facts={facts} />
      </Section>

      <Section title="Season by season">
        <DataTable
          caption={`${driver.name}, season by season`}
          columns={COLUMNS}
          rows={driver.seasons.map((season) => ({
            key: String(season.year),
            highlight: driver.titles.includes(season.year),
            cells: [
              season.year,
              <TeamNames key="teams" teams={season.teams} />,
              season.position ?? '–',
              season.points,
              season.starts,
              season.wins,
              season.podiums,
              season.poles,
            ],
          }))}
        />
      </Section>
    </>
  );
}
