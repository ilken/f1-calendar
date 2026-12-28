import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AddRaceToCalendarButton } from '@/components/AddToCalendar';
import { SessionTimes } from '@/components/SessionTimes';
import { TrackMap } from '@/components/TrackMap';
import { DataTable, DriverName, FactList, Section, TeamName } from '@/components/ui';
import { CALENDAR_DATA, SEASON } from '@/data/calendar.data';
import { CIRCUITS, getCircuit } from '@/data/stats';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => CIRCUITS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const circuit = getCircuit((await params).id);
  if (!circuit) return {};
  return {
    title: circuit.name,
    description: `${circuit.name}: track map, ${circuit.length} km, ${circuit.turns} corners, lap record and every F1 winner.`,
  };
}

const COLUMNS = [{ label: 'Year' }, { label: 'Race' }, { label: 'Winner' }, { label: 'Team' }];

export default async function CircuitPage({ params }: Props) {
  const circuit = getCircuit((await params).id);
  if (!circuit) notFound();

  const race = CALENDAR_DATA.find(({ circuitId }) => circuitId === circuit.id);
  const { lapRecord } = circuit;

  return (
    <>
      <header className="mb-8">
        <p className="mb-2 text-lg text-gray-300">
          {circuit.flag} {circuit.place}, {circuit.country}
        </p>
        <h1 className="text-4xl font-black tracking-tight lg:text-5xl">{circuit.name}</h1>
      </header>

      <div className="mb-12 grid gap-6 lg:grid-cols-2">
        <div className="card flex items-center rounded-lg p-6">
          <TrackMap circuit={circuit} />
        </div>
        <div className="space-y-6">
          {race && (
            <section className="card space-y-4 rounded-lg p-5">
              <h2 className="text-xl font-black">
                {race.grandPrix} {SEASON}, round {race.round}
              </h2>
              <SessionTimes race={race} />
              {race.note && <p className="text-sm text-accent">{race.note}</p>}
              <div className="flex flex-wrap items-center gap-4">
                <AddRaceToCalendarButton race={race} />
                <a href={race.url} target="_blank" rel="noopener noreferrer" className="text-link">
                  Race page on formula1.com
                </a>
              </div>
            </section>
          )}
          <FactList
            facts={[
              { label: 'Length', value: `${circuit.length} km` },
              { label: 'Corners', value: circuit.turns },
              ...(circuit.laps ? [{ label: 'Race laps', value: circuit.laps }] : []),
              {
                label: 'Direction',
                value: circuit.direction === 'CLOCKWISE' ? 'Clockwise' : 'Anti-clockwise',
              },
              ...(lapRecord
                ? [
                    {
                      label: 'Race lap record',
                      value: (
                        <>
                          {lapRecord.time}, <DriverName driver={lapRecord.driver} />,{' '}
                          {lapRecord.year}
                        </>
                      ),
                    },
                  ]
                : []),
              { label: 'Grands Prix held', value: circuit.racesHeld },
              ...(circuit.topDrivers.length > 0
                ? [
                    {
                      label: 'Most wins',
                      value: circuit.topDrivers.map((driver) => (
                        <span key={driver.id} className="block">
                          <DriverName driver={driver} />, {driver.wins}
                        </span>
                      )),
                    },
                  ]
                : []),
              ...(circuit.topTeams.length > 0
                ? [
                    {
                      label: 'Most team wins',
                      value: circuit.topTeams.map((team) => (
                        <span key={team.id} className="block">
                          <TeamName team={team} />, {team.wins}
                        </span>
                      )),
                    },
                  ]
                : []),
            ]}
          />
        </div>
      </div>

      <Section title="Past winners">
        <DataTable
          caption={`Every F1 winner at ${circuit.name}`}
          columns={COLUMNS}
          rows={circuit.winners.map(({ year, grandPrix, winners, team }) => ({
            key: `${year} ${grandPrix}`,
            cells: [
              year,
              grandPrix,
              winners.map((driver) => (
                <span key={driver.id} className="block">
                  <DriverName driver={driver} />
                </span>
              )),
              <TeamName key="team" team={team} />,
            ],
          }))}
        />
      </Section>
    </>
  );
}
