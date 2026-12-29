/**
 * Rebuilds src/data/generated from the latest F1DB release (https://github.com/f1db/f1db, CC BY 4.0).
 * Run once a year with `yarn update-data`, after editing src/data/grid.json and src/data/seasons.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { circuitForm } from './circuit-form.mjs';

const DATA_DIR = fileURLToPath(new URL('../src/data/', import.meta.url));
const MAPS_DIR = fileURLToPath(new URL('../public/circuits/', import.meta.url));
const REPO = 'f1db/f1db';
const TOP = 10;

async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const write = (name, value) =>
  writeFileSync(join(DATA_DIR, 'generated', `${name}.json`), `${JSON.stringify(value, null, 1)}\n`);
const groupBy = (rows, key) => {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(key(row))) groups.set(key(row), []);
    groups.get(key(row)).push(row);
  }
  return groups;
};
const indexBy = (rows, key = (row) => row.id) => new Map(rows.map((row) => [key(row), row]));
const unique = (values) => [...new Set(values)];
const last = (values) => values[values.length - 1];

const dir = mkdtempSync(join(tmpdir(), 'f1db-'));
const release = await (await get(`https://api.github.com/repos/${REPO}/releases/latest`)).json();
const tag = release.tag_name;
const archive = join(dir, 'f1db.tgz');
const asset = `https://github.com/${REPO}/releases/download/${tag}/f1db-json-splitted.tgz`;
writeFileSync(archive, Buffer.from(await (await get(asset)).arrayBuffer()));
execFileSync('tar', ['-xzf', archive, '-C', dir]);
const table = (name) => readJson(join(dir, 'package', 'data', `f1db-${name}.json`));

const grid = readJson(join(DATA_DIR, 'grid.json'));
const calendars = readdirSync(join(DATA_DIR, 'seasons')).map((file) =>
  readJson(join(DATA_DIR, 'seasons', file))
);

const countries = indexBy(table('countries'));
const drivers = indexBy(table('drivers'));
const constructors = indexBy(table('constructors'));
const circuits = indexBy(table('circuits'));
const layouts = indexBy(table('circuits-layouts'));
const grandsPrix = indexBy(table('grands-prix'));
const chassis = indexBy(table('chassis'));
const engines = indexBy(table('engine-manufacturers'));
const chronology = table('constructors-chronology');
const results = table('races-race-results');
const scheduledRaces = table('races');
const racesWithResults = new Set(results.map((row) => row.raceId));
const racesRun = scheduledRaces.filter((race) => racesWithResults.has(race.id));
const raceById = indexBy(racesRun);
const fastestLaps = table('races-fastest-laps');
const practice = [1, 2, 3].flatMap((n) => table(`races-free-practice-${n}-results`));
const qualifying = table('races-qualifying-results');
const pitStops = table('races-pit-stops');
const driverStandings = table('seasons-driver-standings');
const constructorStandings = table('seasons-constructor-standings');
const driverSeasons = table('seasons-drivers');
const constructorSeasons = table('seasons-constructors');
const entrantChassis = table('seasons-entrants-chassis');
rmSync(dir, { recursive: true });

const resultsByDriver = groupBy(results, (row) => row.driverId);
const wins = results.filter((row) => row.positionNumber === 1);
const winsByRace = groupBy(wins, (row) => row.raceId);
const activeDrivers = new Set(grid.teams.flatMap((team) => team.drivers));
const activeTeams = new Set(grid.teams.map((team) => team.id));

const flag = (countryId) =>
  String.fromCodePoint(
    ...[...countries.get(countryId).alpha2Code].map((letter) => 0x1f1a5 + letter.charCodeAt(0))
  );
const team = (id) => ({ id, name: constructors.get(id).name });
const driver = (id) => ({
  id,
  name: drivers.get(id).name,
  flag: flag(drivers.get(id).nationalityCountryId),
});
const teamsIn = (driverId, year) =>
  unique(
    (resultsByDriver.get(driverId) ?? [])
      .filter((row) => row.year === year)
      .sort((a, b) => a.round - b.round)
      .map((row) => row.constructorId)
  ).map(team);
const raceLabel = (race) => `${race.year} ${grandsPrix.get(race.grandPrixId).fullName}`;

const driverChampions = driverStandings.filter((row) => row.championshipWon);
const teamChampions = constructorStandings.filter((row) => row.championshipWon);
const championSeasons = driverChampions
  .map((row) => {
    const season = driverSeasons.find((s) => s.year === row.year && s.driverId === row.driverId);
    const teamRow = teamChampions.find((t) => t.year === row.year);
    return {
      year: row.year,
      driver: driver(row.driverId),
      teams: teamsIn(row.driverId, row.year),
      points: row.points,
      wins: season.totalRaceWins,
      constructor: teamRow ? team(teamRow.constructorId) : null,
    };
  })
  .sort((a, b) => b.year - a.year);

const titlesBy = (rows, idKey) =>
  [...groupBy(rows, (row) => row[idKey])].map(([id, group]) => ({
    id,
    years: group.map((row) => row.year).sort((a, b) => a - b),
  }));
const byTitles = (a, b) => b.years.length - a.years.length || a.years[0] - b.years[0];
const driverTitles = titlesBy(driverChampions, 'driverId').sort(byTitles);
const teamTitles = titlesBy(teamChampions, 'constructorId').sort(byTitles);

write('champions', {
  seasons: championSeasons,
  drivers: driverTitles.map(({ id, years }) => ({
    ...driver(id),
    active: activeDrivers.has(id),
    titles: years.map((year) => ({ year, teams: teamsIn(id, year) })),
  })),
  teams: teamTitles.map(({ id, years }) => ({ ...team(id), active: activeTeams.has(id), years })),
});

const profileIds = unique([...activeDrivers, ...driverTitles.map(({ id }) => id)]);
const profiles = new Set(profileIds);
write(
  'drivers',
  profileIds.map((id) => {
    const info = drivers.get(id);
    if (!info) throw new Error(`grid.json names a driver F1DB doesn't have: ${id}`);
    const starts = (resultsByDriver.get(id) ?? [])
      .filter((row) => row.gridPositionNumber || row.gridPositionText || row.laps)
      .map((row) => raceById.get(row.raceId))
      .sort((a, b) => a.date.localeCompare(b.date));
    const won = wins
      .filter((row) => row.driverId === id)
      .map((row) => raceById.get(row.raceId))
      .sort((a, b) => a.date.localeCompare(b.date));
    return {
      ...driver(id),
      code: info.abbreviation,
      number: info.permanentNumber,
      country: countries.get(info.nationalityCountryId).name,
      born: info.dateOfBirth,
      died: info.dateOfDeath,
      birthplace: `${info.placeOfBirth}, ${countries.get(info.countryOfBirthCountryId).name}`,
      active: activeDrivers.has(id),
      titles: driverTitles.find((row) => row.id === id)?.years ?? [],
      stats: {
        starts: info.totalRaceStarts,
        wins: info.totalRaceWins,
        podiums: info.totalPodiums,
        poles: info.totalPolePositions,
        fastestLaps: info.totalFastestLaps,
        points: info.totalPoints,
        sprintWins: info.totalSprintRaceWins,
      },
      firstRace: starts[0] ? raceLabel(starts[0]) : null,
      firstWin: won[0] ? raceLabel(won[0]) : null,
      lastWin: won.length > 1 ? raceLabel(last(won)) : null,
      seasons: driverSeasons
        .filter((row) => row.driverId === id && row.totalRaceStarts > 0)
        .sort((a, b) => b.year - a.year)
        .map((row) => ({
          year: row.year,
          teams: teamsIn(id, row.year),
          position: row.positionText,
          points: row.totalPoints,
          starts: row.totalRaceStarts,
          wins: row.totalRaceWins,
          podiums: row.totalPodiums,
          poles: row.totalPolePositions,
        })),
    };
  })
);

write(
  'teams',
  grid.teams.map(({ id }) => {
    const info = constructors.get(id);
    if (!info) throw new Error(`grid.json names a team F1DB doesn't have: ${id}`);
    const cars = groupBy(
      entrantChassis.filter((row) => row.constructorId === id),
      (row) => row.year
    );
    const seasons = constructorSeasons
      .filter((row) => row.constructorId === id && row.totalRaceStarts > 0)
      .sort((a, b) => b.year - a.year);
    const latestEntry = last([...cars.entries()].sort(([a], [b]) => a - b))?.[1][0];
    return {
      id,
      fullName: info.fullName,
      flag: flag(info.countryId),
      firstSeason: last(seasons)?.year ?? null,
      engine: latestEntry ? engines.get(latestEntry.engineManufacturerId).name : null,
      titles: teamTitles.find((row) => row.id === id)?.years ?? [],
      driverTitles: championSeasons
        .filter((season) => season.teams.some((entry) => entry.id === id))
        .map(({ year, driver: champion }) => ({ year, driver: champion }))
        .reverse(),
      stats: {
        starts: info.totalRaceStarts,
        wins: info.totalRaceWins,
        podiums: info.totalPodiums,
        poles: info.totalPolePositions,
        fastestLaps: info.totalFastestLaps,
        oneTwos: info.total1And2Finishes,
      },
      lineage: chronology
        .filter((row) => row.parentConstructorId === id)
        .sort((a, b) => a.positionDisplayOrder - b.positionDisplayOrder)
        .map((row) => ({ ...team(row.constructorId), from: row.yearFrom, to: row.yearTo })),
      seasons: seasons.map((row) => ({
        year: row.year,
        cars: unique((cars.get(row.year) ?? []).map((entry) => chassis.get(entry.chassisId).name)),
        position: row.positionText,
        points: row.totalPoints,
        wins: row.totalRaceWins,
        podiums: row.totalPodiums,
      })),
    };
  })
);

mkdirSync(MAPS_DIR, { recursive: true });
const circuitIds = unique(calendars.flatMap(({ races }) => races.map((race) => race.circuitId)));
write(
  'circuits',
  await Promise.all(
    circuitIds.map(async (id) => {
      const info = circuits.get(id);
      if (!info) throw new Error(`A calendar names a circuit F1DB doesn't have: ${id}`);
      const held = racesRun.filter((race) => race.circuitId === id).sort((a, b) => b.year - a.year);
      const layoutId = held[0]?.circuitLayoutId ?? `${id}-1`;
      const layout = layouts.get(layoutId);
      const svg = await (
        await get(
          `https://raw.githubusercontent.com/${REPO}/${tag}/src/assets/circuits/white/${layoutId}.svg`
        )
      ).text();
      writeFileSync(
        join(MAPS_DIR, `${id}.svg`),
        svg.replace('<svg ', '<svg viewBox="0 0 500 500" ')
      );
      const onLayout = new Set(
        held.filter((race) => race.circuitLayoutId === layoutId).map((race) => race.id)
      );
      const record = fastestLaps
        .filter((row) => onLayout.has(row.raceId) && row.timeMillis)
        .sort((a, b) => a.timeMillis - b.timeMillis)[0];
      const circuitWins = held.flatMap((race) => winsByRace.get(race.id) ?? []);
      const leaders = (key, describe) => {
        const counts = [...groupBy(circuitWins, (row) => row[key])];
        const best = Math.max(0, ...counts.map(([, rows]) => rows.length));
        return counts
          .filter(([, rows]) => rows.length === best && best > 1)
          .map(([key]) => ({ ...describe(key), wins: best }));
      };
      return {
        id,
        name: info.fullName,
        place: info.placeName,
        country: countries.get(info.countryId).name,
        flag: flag(info.countryId),
        type: info.type,
        direction: info.direction,
        latitude: info.latitude,
        longitude: info.longitude,
        length: layout.length,
        turns: layout.turns,
        laps: held[0] ? (held[0].scheduledLaps ?? held[0].laps) : null,
        path: svg.match(/\sd="([^"]+)"/)[1],
        racesHeld: held.length,
        firstRace: last(held)?.year ?? null,
        lapRecord: record
          ? { time: record.time, year: record.year, driver: driver(record.driverId) }
          : null,
        topDrivers: leaders('driverId', driver),
        topTeams: leaders('constructorId', team),
        winners: held.map((race) => ({
          year: race.year,
          grandPrix: grandsPrix.get(race.grandPrixId).fullName,
          winners: winsByRace.get(race.id).map((row) => driver(row.driverId)),
          team: team(winsByRace.get(race.id)[0].constructorId),
        })),
      };
    })
  )
);

const formAt = circuitForm({
  races: racesRun,
  results,
  practice,
  qualifying,
  pitStops,
  driverIds: [...activeDrivers],
});
write('form', Object.fromEntries(circuitIds.map((id) => [id, formAt(id)])));

const rank = (rows, key, describe, active) =>
  [...rows]
    .filter((row) => row[key] > 0)
    .sort((a, b) => b[key] - a[key])
    .slice(0, TOP)
    .map((row) => ({ ...describe(row.id), value: row[key], active: active.has(row.id) }));
const driverRecord = (title, key) => ({
  title,
  rows: rank(drivers.values(), key, driver, activeDrivers),
});
const teamRecord = (title, key) => ({
  title,
  rows: rank(constructors.values(), key, team, activeTeams),
});

const ageOn = (born, date) => {
  const [from, to] = [new Date(born), new Date(date)];
  let years = to.getUTCFullYear() - from.getUTCFullYear();
  const birthday = (y) => Date.UTC(y, from.getUTCMonth(), from.getUTCDate());
  let anniversary = birthday(from.getUTCFullYear() + years);
  if (anniversary > to.getTime()) anniversary = birthday(from.getUTCFullYear() + --years);
  return { years, days: Math.round((to.getTime() - anniversary) / 86_400_000) };
};
const ageText = ({ years, days }) => `${years} years, ${days} days`;
const byAge = (a, b) => a.age.years - b.age.years || a.age.days - b.age.days;
const aged = (driverId, race) => ({
  driver: driver(driverId),
  race,
  age: ageOn(drivers.get(driverId).dateOfBirth, race.date),
});
const winAges = wins.map((row) => aged(row.driverId, raceById.get(row.raceId))).sort(byAge);
const titleAges = driverChampions
  .map((row) => ({
    row,
    race: racesRun.find((r) => r.year === row.year && r.driversChampionshipDecider),
  }))
  .filter(({ race }) => race)
  .map(({ row, race }) => aged(row.driverId, race))
  .sort(byAge);

const chronologicalRaces = [...racesRun].sort((a, b) => a.date.localeCompare(b.date));
let streak = { count: 0 };
const running = new Map();
for (const race of chronologicalRaces) {
  const winners = new Set(winsByRace.get(race.id).map((row) => row.driverId));
  for (const id of running.keys()) if (!winners.has(id)) running.delete(id);
  for (const id of winners) {
    const run = {
      id,
      count: (running.get(id)?.count ?? 0) + 1,
      from: running.get(id)?.from ?? race,
      to: race,
    };
    running.set(id, run);
    if (run.count > streak.count) streak = run;
  }
}
const bestSeason = [...driverSeasons].sort((a, b) => b.totalRaceWins - a.totalRaceWins)[0];
const atOneCircuit = [
  ...groupBy(wins, (row) => `${row.driverId}|${raceById.get(row.raceId).circuitId}`),
].sort(([, a], [, b]) => b.length - a.length)[0];
const [circuitKing, kingdom] = atOneCircuit[0].split('|');
const titleFights = driverChampions
  .map((champion) => {
    const runnerUp = driverStandings.find(
      (row) => row.year === champion.year && row.positionNumber === 2
    );
    return { champion, runnerUp, gap: champion.points - runnerUp.points };
  })
  .sort((a, b) => a.gap - b.gap);
const closest = titleFights[0];

const feat = (title, value, driverId, detail) => ({
  title,
  value,
  driver: driver(driverId),
  detail,
});
write('records', {
  drivers: [
    {
      title: 'World titles',
      rows: driverTitles
        .slice(0, TOP)
        .map(({ id, years }) => ({
          ...driver(id),
          value: years.length,
          active: activeDrivers.has(id),
        })),
    },
    driverRecord('Race wins', 'totalRaceWins'),
    driverRecord('Pole positions', 'totalPolePositions'),
    driverRecord('Podiums', 'totalPodiums'),
    driverRecord('Fastest laps', 'totalFastestLaps'),
    driverRecord('Race starts', 'totalRaceStarts'),
    driverRecord('Sprint wins', 'totalSprintRaceWins'),
    driverRecord('Grand slams', 'totalGrandSlams'),
  ],
  teams: [
    {
      title: "Constructors' titles",
      rows: teamTitles
        .slice(0, TOP)
        .map(({ id, years }) => ({
          ...team(id),
          value: years.length,
          active: activeTeams.has(id),
        })),
    },
    teamRecord('Race wins', 'totalRaceWins'),
    teamRecord('Pole positions', 'totalPolePositions'),
    teamRecord('One-two finishes', 'total1And2Finishes'),
  ],
  feats: [
    feat(
      'Most wins in a season',
      `${bestSeason.totalRaceWins} wins`,
      bestSeason.driverId,
      String(bestSeason.year)
    ),
    feat(
      'Longest winning streak',
      `${streak.count} in a row`,
      streak.id,
      `${raceLabel(streak.from)} to ${raceLabel(streak.to)}`
    ),
    feat(
      'Most wins at one circuit',
      `${atOneCircuit[1].length} wins`,
      circuitKing,
      circuits.get(kingdom).fullName
    ),
    feat(
      'Closest title fight',
      `${closest.gap} ${closest.gap === 1 ? 'point' : 'points'}`,
      closest.champion.driverId,
      `Beat ${drivers.get(closest.runnerUp.driverId).name} in ${closest.champion.year}`
    ),
    feat(
      'Youngest race winner',
      ageText(winAges[0].age),
      winAges[0].driver.id,
      raceLabel(winAges[0].race)
    ),
    feat(
      'Oldest race winner',
      ageText(last(winAges).age),
      last(winAges).driver.id,
      raceLabel(last(winAges).race)
    ),
    feat(
      'Youngest champion',
      ageText(titleAges[0].age),
      titleAges[0].driver.id,
      raceLabel(titleAges[0].race)
    ),
    feat(
      'Oldest champion',
      ageText(last(titleAges).age),
      last(titleAges).driver.id,
      raceLabel(last(titleAges).race)
    ),
  ],
});

write(
  'winners',
  Object.fromEntries(
    calendars.map(({ season }) => [
      season,
      Object.fromEntries(
        racesRun
          .filter((race) => race.year === season)
          .map((race) => [race.round, driver(winsByRace.get(race.id)[0].driverId)])
      ),
    ])
  )
);

const latest = last(chronologicalRaces);
write('meta', {
  release: tag,
  year: latest.year,
  round: latest.round,
  seasonComplete: scheduledRaces.every(
    (race) => race.year > latest.year || racesWithResults.has(race.id)
  ),
});

const missing = [...activeDrivers].filter((id) => !profiles.has(id));
if (missing.length) throw new Error(`No profile for ${missing.join(', ')}`);
console.log(`Data rebuilt from F1DB ${tag}: ${latest.year} round ${latest.round}`);
