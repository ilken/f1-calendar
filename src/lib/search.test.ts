import { searchItems } from './search';
import { buildSearchIndex } from './searchIndex';

const INDEX = buildSearchIndex();
const first = (query: string) => searchItems(INDEX, query)[0];

describe('searchItems', () => {
  it.each([
    ['hamilton', '/drivers/lewis-hamilton/'],
    ['senna', '/drivers/ayrton-senna/'],
    ['hulkenberg', '/drivers/nico-hulkenberg/'],
    ['camara', '/drivers/rafael-camara/'],
    ['1994', '/champions/#1994'],
    ['ferrari', '/teams/ferrari/'],
    ['silverstone', '/circuits/silverstone/'],
    ['bahrain grand', '/circuits/bahrain/'],
    ['british grand prix', '/circuits/silverstone/'],
    ['istanbul', '/circuits/istanbul/'],
  ])('finds %s', (query, href) => {
    expect(first(query)?.href).toBe(href);
  });

  it('needs every word to match', () => {
    expect(searchItems(INDEX, 'hamilton zzz')).toEqual([]);
  });

  it('returns nothing for a blank query', () => {
    expect(searchItems(INDEX, '  ')).toEqual([]);
  });

  it('gives every entry a unique key', () => {
    const keys = INDEX.map(({ kind, title }) => `${kind}-${title}`);
    expect(keys.filter((key, index) => keys.indexOf(key) !== index)).toEqual([]);
  });
});
