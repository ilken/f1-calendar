import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SeasonMap } from '@/components/SeasonMap';
import { PageHeader, Section } from '@/components/ui';
import { BASE_PATH } from '@/config/site.config';
import { CALENDAR_DATA, SEASON } from '@/data/calendar.data';
import { CIRCUITS, getCircuit, type Circuit } from '@/data/stats';

export const metadata: Metadata = {
  title: `${SEASON} circuits`,
  description: `Track maps, lap records and past winners for every ${SEASON} F1 circuit.`,
};

const stops = CALENDAR_DATA.flatMap((race) => {
  const circuit = getCircuit(race.circuitId);
  return circuit ? [{ race, circuit }] : [];
});
const otherCircuits = CIRCUITS.filter(
  ({ id }) => !CALENDAR_DATA.some((race) => race.circuitId === id)
);

function CircuitCard({ circuit, round }: { circuit: Circuit; round?: number }) {
  return (
    <li className="card flex items-center gap-4 rounded-lg p-4 hover:border-primary">
      <Image
        src={`${BASE_PATH}/circuits/${circuit.id}.svg`}
        alt=""
        width={96}
        height={96}
        className="shrink-0"
      />
      <div>
        <h3 className="text-lg font-black leading-tight">
          <Link href={`/circuits/${circuit.id}/`} className="card-link">
            {circuit.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-gray-400">
          {circuit.flag} {circuit.country}
          {round && ` · Round ${round}`}
        </p>
        <p className="text-sm text-gray-400">
          {circuit.length} km · {circuit.turns} corners
        </p>
      </div>
    </li>
  );
}

export default function CircuitsPage() {
  return (
    <>
      <PageHeader title={`${SEASON} circuits`}>
        {stops.length} tracks, in race order. Open one for its map, lap record and past winners.
      </PageHeader>
      <Section title="Around the world">
        <SeasonMap
          stops={stops.map(({ race, circuit }) => ({
            round: race.round,
            name: race.name,
            circuitId: circuit.id,
            latitude: circuit.latitude,
            longitude: circuit.longitude,
          }))}
        />
      </Section>
      <Section title="Every track">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stops.map(({ race, circuit }) => (
            <CircuitCard key={circuit.id} circuit={circuit} round={race.round} />
          ))}
        </ul>
      </Section>
      {otherCircuits.length > 0 && (
        <Section title={`Not on the ${SEASON} calendar`}>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {otherCircuits.map((circuit) => (
              <CircuitCard key={circuit.id} circuit={circuit} />
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
