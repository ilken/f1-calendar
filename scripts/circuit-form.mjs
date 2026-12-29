/** Scores each current driver at a circuit from 0 to 100 on six things, over the last ten seasons. */
export const SEASONS = 10;
const FIELD = 20;
const MIN_STARTS = 3;
// A stop this long is a red flag or a repair, not a pit stop.
const LONGEST_STOP = 60_000;
const WEIGHTS = { practice: 10, qualifying: 25, race: 35, gains: 10, finishing: 15, pitStops: 5 };

const mean = (values) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const clamp = (value) => Math.max(0, Math.min(100, value));
const round = (value, digits = 0) => (value === null ? null : Number(value.toFixed(digits)));
const gridSlot = (row) => Math.min(row.gridPositionNumber ?? FIELD, FIELD);
const push = (map, key, value) => map.set(key, [...(map.get(key) ?? []), value]);

const SCORES = {
  practice: (position) => clamp(100 - ((position - 1) * 100) / (FIELD - 1)),
  qualifying: (position) => clamp(100 - ((position - 1) * 100) / (FIELD - 1)),
  race: (position) => clamp(100 - ((position - 1) * 100) / (FIELD - 1)),
  gains: (places) => clamp(50 + places * 12.5),
  finishing: (share) => share * 100,
  pitStops: (seconds) => clamp(100 - seconds * 20),
};

export function circuitForm({ races, results, practice, qualifying, pitStops, driverIds }) {
  const since = Math.max(...races.map((race) => race.year)) - SEASONS + 1;
  const recent = (rows) => rows.filter((row) => row.year >= since);
  const key = (row) => `${row.raceId}|${row.driverId}`;
  const started = recent(results).filter((row) => !/^(DNS|DNQ|DNP|DNPQ)$/.test(row.positionText));

  const finishesFrom = new Map();
  for (const row of started) {
    if (row.positionNumber) push(finishesFrom, gridSlot(row), row.positionNumber);
  }
  const usualFinish = new Map([...finishesFrom].map(([slot, all]) => [slot, mean(all)]));

  const practiced = new Map();
  for (const row of recent(practice)) {
    if (row.positionNumber) push(practiced, key(row), row.positionNumber);
  }
  const qualified = new Map(
    recent(qualifying).map((row) => [key(row), row.positionNumber ?? row.positionDisplayOrder])
  );

  const stopsByRace = new Map();
  for (const row of recent(pitStops)) {
    if (row.timeMillis && row.timeMillis < LONGEST_STOP) push(stopsByRace, row.raceId, row);
  }
  const secondsLost = new Map();
  for (const stops of stopsByRace.values()) {
    const usual = median(stops.map((row) => row.timeMillis));
    for (const row of stops) {
      push(secondsLost, key(row), Math.max(0, row.timeMillis - usual) / 1000);
    }
  }

  return (circuitId) => {
    const held = new Set(
      recent(races)
        .filter((race) => race.circuitId === circuitId)
        .map((race) => race.id)
    );
    const drivers = driverIds
      .map((id) => {
        const starts = started.filter((row) => row.driverId === id && held.has(row.raceId));
        if (starts.length === 0) return null;
        const finishes = starts.filter((row) => row.positionNumber);
        const facts = {
          practice: mean(starts.map((row) => mean(practiced.get(key(row)) ?? [])).filter(Boolean)),
          qualifying: mean(starts.map((row) => qualified.get(key(row))).filter(Boolean)),
          race: mean(finishes.map((row) => row.positionNumber)),
          gains: mean(finishes.map((row) => usualFinish.get(gridSlot(row)) - row.positionNumber)),
          finishing: finishes.length / starts.length,
          pitStops: mean(starts.flatMap((row) => secondsLost.get(key(row)) ?? [])),
        };
        // No finish at all scores 0 for the race; practice or stops nobody recorded are left out.
        const scores = Object.fromEntries(
          Object.entries(facts).map(([name, fact]) => {
            if (fact !== null) return [name, SCORES[name](fact)];
            return [name, name === 'race' || name === 'gains' ? 0 : null];
          })
        );
        const counted = Object.keys(WEIGHTS).filter((name) => scores[name] !== null);
        const weight = counted.reduce((sum, name) => sum + WEIGHTS[name], 0);
        const total = counted.reduce((sum, name) => sum + scores[name] * WEIGHTS[name], 0);
        return {
          id,
          starts: starts.length,
          finishes: finishes.length,
          ranked: starts.length >= Math.min(MIN_STARTS, held.size),
          score: round(total / weight),
          scores: Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, round(v)])),
          facts: Object.fromEntries(Object.entries(facts).map(([k, v]) => [k, round(v, 1)])),
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.ranked - a.ranked || b.score - a.score || b.starts - a.starts);
    return { since, races: held.size, drivers };
  };
}
