import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site.config';
import { PAST_SEASONS } from '@/data/calendar.data';
import { CIRCUITS, DRIVERS, TEAMS } from '@/data/stats';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '',
    'drivers/',
    'teams/',
    'circuits/',
    'champions/',
    'records/',
    ...PAST_SEASONS.map(({ season }) => `${season}/`),
    ...DRIVERS.map(({ id }) => `drivers/${id}/`),
    ...TEAMS.map(({ id }) => `teams/${id}/`),
    ...CIRCUITS.map(({ id }) => `circuits/${id}/`),
  ];
  return paths.map((path) => ({ url: `${siteConfig.url}/${path}` }));
}
