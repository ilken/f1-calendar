export type SearchItem = {
  kind: 'Race' | 'Driver' | 'Team' | 'Circuit' | 'Season' | 'Record';
  title: string;
  detail: string;
  href: string;
  keywords?: string;
};

const MAX_RESULTS = 12;

export const normalise = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

function score(item: SearchItem, words: string[]): number {
  const title = normalise(item.title);
  const everything = normalise(`${item.title} ${item.detail} ${item.keywords ?? ''}`);
  if (!words.every((word) => everything.includes(word))) return 0;

  const query = words.join(' ');
  if (title === query) return 5;
  if (title.startsWith(query)) return 4;
  if (words.every((word) => title.split(/[\s-]+/).some((part) => part.startsWith(word)))) return 3;
  if (words.every((word) => title.includes(word))) return 2;
  return 1;
}

export function searchItems(items: SearchItem[], query: string): SearchItem[] {
  const words = normalise(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return items
    .map((item) => ({ item, points: score(item, words) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, MAX_RESULTS)
    .map(({ item }) => item);
}
