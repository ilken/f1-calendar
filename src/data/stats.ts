import championsJson from './generated/champions.json';
import circuitsJson from './generated/circuits.json';
import driversJson from './generated/drivers.json';
import metaJson from './generated/meta.json';
import recordsJson from './generated/records.json';
import teamsJson from './generated/teams.json';
import winnersJson from './generated/winners.json';
import gridJson from './grid.json';

export type DriverRef = { id: string; name: string; flag: string };
export type TeamRef = { id: string; name: string };

export type Driver = DriverRef & {
  code: string;
  number: string | null;
  country: string;
  born: string;
  died: string | null;
  birthplace: string;
  active: boolean;
  titles: number[];
  stats: {
    starts: number;
    wins: number;
    podiums: number;
    poles: number;
    fastestLaps: number;
    points: number;
    sprintWins: number;
  };
  firstRace: string | null;
  firstWin: string | null;
  lastWin: string | null;
  seasons: {
    year: number;
    teams: TeamRef[];
    position: string | null;
    points: number;
    starts: number;
    wins: number;
    podiums: number;
    poles: number;
  }[];
};

export type GridTeam = {
  id: string;
  name: string;
  base: string;
  color: string;
  body?: string;
  trim: string;
  drivers: string[];
};

export type Team = GridTeam & {
  fullName: string;
  flag: string;
  firstSeason: number | null;
  engine: string | null;
  titles: number[];
  driverTitles: { year: number; driver: DriverRef }[];
  stats: {
    starts: number;
    wins: number;
    podiums: number;
    poles: number;
    fastestLaps: number;
    oneTwos: number;
  };
  lineage: (TeamRef & { from: number; to: number | null })[];
  seasons: {
    year: number;
    cars: string[];
    position: string | null;
    points: number;
    wins: number;
    podiums: number;
  }[];
};

export type Circuit = {
  id: string;
  name: string;
  place: string;
  country: string;
  flag: string;
  type: string;
  direction: string;
  latitude: number;
  longitude: number;
  length: number;
  turns: number;
  laps: number | null;
  path: string;
  racesHeld: number;
  firstRace: number | null;
  lapRecord: { time: string; year: number; driver: DriverRef } | null;
  topDrivers: (DriverRef & { wins: number })[];
  topTeams: (TeamRef & { wins: number })[];
  winners: { year: number; grandPrix: string; winners: DriverRef[]; team: TeamRef }[];
};

export type RankRow = { id: string; name: string; flag?: string; value: number; active: boolean };
export type Ranking = { title: string; rows: RankRow[] };

type Champions = {
  seasons: {
    year: number;
    driver: DriverRef;
    teams: TeamRef[];
    points: number;
    wins: number;
    constructor: TeamRef | null;
  }[];
  drivers: (DriverRef & { active: boolean; titles: { year: number; teams: TeamRef[] }[] })[];
  teams: (TeamRef & { active: boolean; years: number[] })[];
};

export const DRIVERS = driversJson as Driver[];
export const CIRCUITS = circuitsJson as Circuit[];
export const CHAMPIONS = championsJson as unknown as Champions;
export const RECORDS = recordsJson as {
  drivers: Ranking[];
  teams: Ranking[];
  feats: { title: string; value: string; driver: DriverRef; detail: string }[];
};
export const TEAMS: Team[] = gridJson.teams.map((entry) => {
  const facts = teamsJson.find(({ id }) => id === entry.id);
  if (!facts) throw new Error(`Run "yarn update-data": no data for team ${entry.id}`);
  return { ...facts, ...entry };
});

const byWins = (a: Team, b: Team) =>
  b.stats.wins - a.stats.wins || b.stats.podiums - a.stats.podiums;
export const TEAMS_BY_WINS = [...TEAMS].sort(byWins);
export const TEAMS_BY_TITLES = [...TEAMS].sort(
  (a, b) => b.titles.length - a.titles.length || byWins(a, b)
);

const winners: Record<string, Record<string, DriverRef>> = winnersJson;
export const winnersOf = (season: number) => winners[season] ?? {};

const driversById = new Map(DRIVERS.map((driver) => [driver.id, driver]));
const teamsById = new Map(TEAMS.map((team) => [team.id, team]));
const circuitsById = new Map(CIRCUITS.map((circuit) => [circuit.id, circuit]));

export const getDriver = (id: string) => driversById.get(id);
export const getTeam = (id: string) => teamsById.get(id);
export const getCircuit = (id: string) => circuitsById.get(id);
export const teamOf = (driverId: string) => TEAMS.find((team) => team.drivers.includes(driverId));

export const DATA_AS_OF = metaJson.seasonComplete
  ? `to the end of ${metaJson.year}`
  : `up to round ${metaJson.round} of ${metaJson.year}`;
