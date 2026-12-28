import { CALENDAR_DATA, SEASON } from '@/data/calendar.data';
import { CHAMPIONS, CIRCUITS, DRIVERS, RECORDS, TEAMS, teamOf } from '@/data/stats';
import type { SearchItem } from './search';
import { slugify } from './slugify';

export function buildSearchIndex(): SearchItem[] {
  return [
    ...DRIVERS.map((driver): SearchItem => {
      const titles = driver.titles.length;
      return {
        kind: 'Driver',
        title: driver.name,
        detail: [
          teamOf(driver.id)?.name,
          titles > 0 && `${titles}× world champion`,
          !teamOf(driver.id) && titles === 0 && driver.country,
        ]
          .filter(Boolean)
          .join(' · '),
        href: `/drivers/${driver.id}/`,
        keywords: `${driver.code} ${driver.number ?? ''} ${driver.country}`,
      };
    }),
    ...TEAMS.map((team): SearchItem => ({
      kind: 'Team',
      title: team.name,
      detail: team.base,
      href: `/teams/${team.id}/`,
      keywords: `${team.fullName} ${team.lineage.map(({ name }) => name).join(' ')} ${team.seasons
        .slice(0, 5)
        .flatMap(({ cars }) => cars)
        .join(' ')}`,
    })),
    ...CALENDAR_DATA.map((race): SearchItem => ({
      kind: 'Race',
      title: race.grandPrix,
      detail: `Round ${race.round} of ${SEASON}`,
      href: `/circuits/${race.circuitId}/`,
      keywords: `${race.name} ${race.location}`,
    })),
    ...CIRCUITS.map((circuit): SearchItem => ({
      kind: 'Circuit',
      title: circuit.name,
      detail: `${circuit.place}, ${circuit.country}`,
      href: `/circuits/${circuit.id}/`,
      keywords: circuit.id,
    })),
    ...CHAMPIONS.seasons.map((season): SearchItem => ({
      kind: 'Season',
      title: `${season.year} champion`,
      detail: `${season.driver.name}, ${season.teams.map(({ name }) => name).join(' / ')}`,
      href: `/champions/#${season.year}`,
    })),
    ...[...RECORDS.drivers, ...RECORDS.teams].map(({ title, rows }): SearchItem => ({
      kind: 'Record',
      title: `Most ${title.toLowerCase()}${rows[0].flag ? '' : ' by a team'}`,
      detail: `${rows[0].name}, ${rows[0].value}`,
      href: `/records/#${slugify(`${title} ${rows[0].flag ? 'drivers' : 'teams'}`)}`,
    })),
  ];
}
