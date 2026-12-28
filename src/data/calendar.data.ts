import season2026 from './seasons/2026.json';
import season2027 from './seasons/2027.json';

export type Race = {
  round: number;
  slug: string;
  countryFlag: string;
  name: string;
  grandPrix: string;
  circuitId: string;
  circuit: string;
  location: string;
  /** Grand prix start time as an ISO 8601 UTC timestamp */
  date: string;
  qualifying: string;
  sprint: string | null;
  url: string;
  note?: string;
};

export type Season = { season: number; races: Race[] };

export const CURRENT_SEASON: Season = season2027;
export const PAST_SEASONS: Season[] = [season2026];

export const SEASON = CURRENT_SEASON.season;
export const CALENDAR_DATA = CURRENT_SEASON.races;
export const TOTAL_ROUNDS = CALENDAR_DATA.length;
