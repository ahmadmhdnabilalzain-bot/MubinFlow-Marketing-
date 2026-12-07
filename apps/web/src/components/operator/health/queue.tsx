import type { HealthSnapshot } from "@payroll/marketing-watch";
import { failuresByCause, queueView } from "@payroll/marketing-watch";
import { Badge } from "../../ui/badge";
import { Card } from "../../ui/card";
import { fill } from "../../../lib/health-text";
import { num } from "../../../lib/format";
import { words } from "./text";

const mins = (ms: number | null) => ms === null ? null
  : Math.round(ms / 60_000);

export async function Queue({ s }: { s: HealthSnapshot }) {
  const { t, locale } = await words();
  return <Card className="overflow-x-auto p-0">
    <table className="w-full min-w-[34rem] text-start text-sm">
      <thead className="text-ink-2"><tr className="border-b border-line">
        <th scope="col" className="p-3 text-start font-medium">{t.kind}</th>
        <th scope="col" className="p-3 text-start font-medium">{t.depth}</th>
        <th scope="col" className="p-3 text-start font-medium">
          {t.oldest}</th>
        <th scope="col" className="p-3 text-start font-medium">{t.bound}</th>
      </tr></thead>
      <tbody>{queueView(s).map((q) => <tr key={q.kind}
        className="border-b border-line last:border-0">
        <th scope="row" className="p-3 text-start font-medium">
          {q.kind}<br /><span className="text-xs font-normal text-ink-3">
            {q.personFacing ? t.person : t.background}</span></th>
        <td className="p-3 tabular-nums">{num(locale, q.depth)}</td>
        <td className="p-3 tabular-nums">
          {q.waitedMs === null ? t.none
            : `${num(locale, mins(q.waitedMs) ?? 0)} ${t.min}`}
          {q.late ? <Badge tone="bad" className="ms-2">{t.late}</Badge>
            : null}</td>
        <td className="p-3 tabular-nums">{q.boundMs === null ? t.none
          : `${mins(q.boundMs)} ${t.min}`}</td>
      </tr>)}</tbody>
    </table>
  </Card>;
}

export async function RunsByState({ s }: { s: HealthSnapshot }) {
  const { t, locale } = await words();
  const rows: [string, number, "neutral" | "accent" | "bad" | "warn"][] = [
    [t.waiting, s.runs.waiting, "neutral"], [t.running, s.runs.running,
      "accent"], [t.done, s.runs.done, "neutral"],
    [t.failedState, s.runs.failed, s.runs.failed > 0 ? "bad" : "neutral"],
    [t.held, s.runs.held, s.runs.held > 0 ? "warn" : "neutral"]];
  return <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
    {rows.map(([l, n, tone]) => <li key={l}><Card className="p-4">
      <p className="text-sm text-ink-2">{l}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">
        {num(locale, n)}</p>
      <Badge tone={tone} className="mt-1 sr-only">{l}</Badge>
    </Card></li>)}
  </ul>;
}

export async function Failures({ s }: { s: HealthSnapshot }) {
  const { t, locale } = await words();
  const rows = failuresByCause(s);
  if (rows.length === 0) return <Card className="text-ink-2">
    {t.noFailures}</Card>;
  const { finished, failed } = s.lastHour;
  return <Card className="p-0">
    <p className="border-b border-line p-3 text-sm text-ink-2">
      {fill(t.rate, { n: num(locale, finished), f: num(locale, failed) })}
    </p>
    <table className="w-full text-sm">
      <thead className="text-ink-2"><tr className="border-b border-line">
        <th scope="col" className="p-3 text-start font-medium">{t.cause}</th>
        <th scope="col" className="p-3 text-start font-medium">{t.hour}</th>
        <th scope="col" className="p-3 text-start font-medium">{t.day}</th>
      </tr></thead>
      <tbody>{rows.map((r) => <tr key={r.cause}
        className="border-b border-line last:border-0">
        <th scope="row" className="p-3 text-start font-medium">
          {r.cause}</th>
        <td className="p-3 tabular-nums">{num(locale, r.hour)}</td>
        <td className="p-3 tabular-nums">{num(locale, r.day)}</td>
      </tr>)}</tbody>
    </table>
  </Card>;
}
