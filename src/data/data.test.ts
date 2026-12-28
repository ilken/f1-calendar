import { CURRENT_SEASON, PAST_SEASONS } from './calendar.data';
import {
  CHAMPIONS,
  getCircuit,
  getDriver,
  RECORDS,
  TEAMS,
  TEAMS_BY_TITLES,
  TEAMS_BY_WINS,
  winnersOf,
} from './stats';

const titlesOf = (id: string) => CHAMPIONS.drivers.find((driver) => driver.id === id)?.titles;

describe('calendars', () => {
  it.each([CURRENT_SEASON, ...PAST_SEASONS])('$season is complete and in order', ({ races }) => {
    races.forEach((race, index) => {
      expect(race.round).toBe(index + 1);
      expect(getCircuit(race.circuitId)).toBeDefined();
      expect(Date.parse(race.qualifying)).toBeLessThan(Date.parse(race.date));
      if (race.sprint) expect(Date.parse(race.sprint)).toBeLessThan(Date.parse(race.qualifying));
      if (index > 0) {
        expect(Date.parse(race.date)).toBeGreaterThan(Date.parse(races[index - 1].date));
      }
    });
  });

  it('has a winner for every past race', () => {
    PAST_SEASONS.forEach(({ season, races }) => {
      expect(Object.keys(winnersOf(season))).toHaveLength(races.length);
    });
  });
});

describe('the grid', () => {
  it('has 11 teams of two drivers, each with a profile', () => {
    const ids = TEAMS.flatMap((team) => team.drivers);
    expect(TEAMS).toHaveLength(11);
    expect(new Set(ids).size).toBe(22);
    ids.forEach((id) => expect(getDriver(id)).toBeDefined());
  });
});

describe('team order', () => {
  const ids = (teams: typeof TEAMS) => teams.slice(0, 5).map(({ id }) => id);

  it('puts the most titles first and breaks ties on wins', () => {
    expect(ids(TEAMS_BY_TITLES)).toEqual([
      'ferrari',
      'mclaren',
      'mercedes',
      'williams',
      'red-bull',
    ]);
  });

  it('puts the most wins first', () => {
    expect(ids(TEAMS_BY_WINS)).toEqual(['ferrari', 'mclaren', 'mercedes', 'red-bull', 'williams']);
  });
});

describe('champions and records', () => {
  it.each([
    ['lewis-hamilton', 7],
    ['michael-schumacher', 7],
    ['juan-manuel-fangio', 5],
    ['max-verstappen', 4],
  ])('credits %s with %d titles', (id, titles) => {
    expect(titlesOf(id)).toHaveLength(titles);
  });

  it('has one champion for every season', () => {
    const years = CHAMPIONS.seasons.map(({ year }) => year);
    expect(new Set(years).size).toBe(years.length);
    expect(years.length).toBe(years[0] - 1950 + 1);
  });

  it('ranks every record from high to low', () => {
    [...RECORDS.drivers, ...RECORDS.teams].forEach(({ rows }) => {
      const values = rows.map(({ value }) => value);
      expect(values).toEqual([...values].sort((a, b) => b - a));
    });
  });
});
