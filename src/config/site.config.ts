import { SEASON } from '../data/calendar.data';

/** Served at ilken.pages.dev/f1-calendar/; Next.js leaves public-file URLs for us to prefix. */
export const BASE_PATH = '/f1-calendar';

export const siteConfig = {
  name: `F1 ${SEASON} Calendar`,
  title: `F1 ${SEASON} Race Calendar, Drivers, Teams and Records`,
  description: `Every ${SEASON} Formula 1 race in your timezone, plus the drivers, teams, circuits, champions and all-time records.`,
  url: `https://ilken.pages.dev${BASE_PATH}`,
  themeColor: '#ff2800',
};
