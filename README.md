# F1 Race Calendar

Every Formula 1 race in your timezone, plus the drivers, teams, circuits, champions and all-time records.

Live site: [ilken.pages.dev/f1-calendar](https://ilken.pages.dev/f1-calendar/)

## Features

- 2027 calendar: 24 races, 10 Sprints, with Sprint, qualifying and race times
- Start-lights countdown, season progress and calendar downloads (.ics)
- Driver, team and circuit pages, with a drawn car for each team and a track map for each circuit
- A six-sided chart on each circuit page comparing how today's drivers have done there
- Every world champion since 1950, and all-time top 10s
- Search (⌘K or Ctrl+K)
- Past seasons with their winners

## Yearly update

Nothing here needs updating during a season. Once a year, after the last race:

1. Copy `src/data/seasons/2027.json` to the new year and fill in the new calendar (times in UTC).
2. In `src/data/calendar.data.ts`, make it `CURRENT_SEASON` and move the old one to `PAST_SEASONS`.
3. Edit `src/data/grid.json`: the season, teams, colours and driver ids.
4. Run `yarn update-data`. It rebuilds `src/data/generated` and `public/circuits` from the latest [F1DB](https://github.com/f1db/f1db) release, and stops if it doesn't know a driver, team or circuit.
5. Run `yarn test` and update the dates the tests use.

Statistics and track maps come from F1DB (CC BY 4.0). Map outlines come from Natural Earth (public domain).

## Tech Stack

- Next.js 15 with App Router
- TypeScript
- Tailwind CSS
- Jotai for state management
- date-fns-tz for timezone handling
- Jest & React Testing Library
- Mantine UI components

## Getting Started

```bash
# Install dependencies
yarn install

# Run development server
yarn dev

# Run tests
yarn test

# Build for production
yarn build
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Testing

```bash
# Run tests
yarn test

# Run tests in watch mode
yarn test:watch

# Generate coverage report
yarn test:coverage
```

## Project Structure

```
scripts/update-data.mjs   Yearly data rebuild
src/app/                  Pages
src/components/           React components
src/data/seasons/         Calendars, edited by hand
src/data/grid.json        Teams and drivers, edited by hand
src/data/generated/       Built by the script, never edited
src/lib/                  Dates, search and calendar files
```

## Scripts

- `yarn dev` - Start development server
- `yarn build` - Build for production
- `yarn start` - Start production server
- `yarn update-data` - Rebuild the statistics from F1DB
- `yarn test` - Run tests
- `yarn lint` - Run ESLint
- `yarn format` - Format code with Prettier

## Environment Variables

None required for basic setup.

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## License

MIT

## Author

i14u
