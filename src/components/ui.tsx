import Link from 'next/link';
import type { ReactNode } from 'react';
import { getDriver, getTeam, type DriverRef, type TeamRef } from '@/data/stats';

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-10 max-w-3xl">
      <h1 className="text-4xl font-black tracking-tight lg:text-5xl">{title}</h1>
      {children && <p className="mt-3 text-lg text-gray-300">{children}</p>}
    </header>
  );
}

export function Section({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mb-12 scroll-mt-24">
      <h2 className="mb-4 text-2xl font-black">{title}</h2>
      {children}
    </section>
  );
}

export function StatGrid({ stats }: { stats: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {stats.map(({ label, value }) => (
        <div key={label} className="card flex flex-col-reverse justify-end rounded-lg p-4">
          <dt className="text-sm text-gray-400">{label}</dt>
          <dd className="text-3xl font-black tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FactList({ facts }: { facts: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="card divide-y divide-white/10 rounded-lg px-5">
      {facts.map(({ label, value }) => (
        <div key={label} className="flex justify-between gap-6 py-3">
          <dt className="shrink-0 text-gray-400">{label}</dt>
          <dd className="text-right font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DriverName({ driver }: { driver: DriverRef }) {
  const label = (
    <>
      <span aria-hidden="true">{driver.flag}</span> {driver.name}
    </>
  );
  if (!getDriver(driver.id)) return <span>{label}</span>;
  return (
    <Link href={`/drivers/${driver.id}/`} className="text-link">
      {label}
    </Link>
  );
}

export function TeamName({ team }: { team: TeamRef }) {
  const current = getTeam(team.id);
  if (!current) return <span>{team.name}</span>;
  return (
    <Link href={`/teams/${team.id}/`} className="text-link">
      {team.name}
    </Link>
  );
}

export function TeamNames({ teams }: { teams: TeamRef[] }) {
  return teams.map((team, index) => (
    <span key={team.id}>
      {index > 0 && ' / '}
      <TeamName team={team} />
    </span>
  ));
}

export type Column = { label: string; numeric?: boolean };

export function DataTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: Column[];
  rows: { key: string; id?: string; highlight?: boolean; cells: ReactNode[] }[];
}) {
  return (
    <div
      className="card overflow-x-auto rounded-lg"
      tabIndex={0}
      role="region"
      aria-label={caption}
    >
      <table className="w-full whitespace-nowrap text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-white/15 text-sm text-gray-400">
            {columns.map(({ label, numeric }) => (
              <th key={label} scope="col" className={`px-4 py-3 ${numeric ? 'text-right' : ''}`}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, id, highlight, cells }) => (
            <tr
              key={key}
              id={id}
              className={`target:bg-accent/20 scroll-mt-28 border-b border-white/5 last:border-0 ${
                highlight ? 'text-accent' : ''
              }`}
            >
              {cells.map((cell, index) => (
                <td
                  key={columns[index].label}
                  className={`px-4 py-2.5 ${columns[index].numeric ? 'text-right tabular-nums' : ''}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
