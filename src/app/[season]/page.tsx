import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RaceCalendar } from '@/components/RaceCalendar';
import { DriverName, PageHeader, TeamName } from '@/components/ui';
import { PAST_SEASONS } from '@/data/calendar.data';
import { CHAMPIONS, getDriver, winnersOf } from '@/data/stats';

type Props = { params: Promise<{ season: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  PAST_SEASONS.map(({ season }) => ({ season: String(season) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { season } = await params;
  return {
    title: `${season} season`,
    description: `Every race and winner of the ${season} F1 season.`,
  };
}

export default async function PastSeasonPage({ params }: Props) {
  const { season } = await params;
  const calendar = PAST_SEASONS.find((entry) => String(entry.season) === season);
  if (!calendar) notFound();

  const champion = CHAMPIONS.seasons.find(({ year }) => year === calendar.season);
  const winners = Object.fromEntries(
    Object.entries(winnersOf(calendar.season)).map(([round, driver]) => [
      round,
      {
        name: driver.name,
        flag: driver.flag,
        href: getDriver(driver.id) ? `/drivers/${driver.id}/` : null,
      },
    ])
  );

  return (
    <>
      <PageHeader title={`${season} season`}>
        {champion && (
          <>
            Champion: <DriverName driver={champion.driver} />, with {champion.wins} wins and{' '}
            {champion.points} points.{' '}
            {champion.constructor && (
              <>
                Team title: <TeamName team={champion.constructor} />.
              </>
            )}
          </>
        )}
      </PageHeader>
      <RaceCalendar races={calendar.races} winners={winners} />
    </>
  );
}
