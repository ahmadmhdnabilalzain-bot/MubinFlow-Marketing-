import type { GrantRow, HealthSnapshot, ReadRow }
  from "@payroll/marketing-watch";
import { withBase } from "../../../lib/base-path";
import { lapsing } from "@payroll/marketing-watch";
import { Badge } from "../../ui/badge";
import { Card } from "../../ui/card";
import { dateTime } from "../../../lib/format";
import { fill, words } from "./text";

export async function Grants({ s, only }: { s: HealthSnapshot;
  only?: GrantRow[] }) {
  const { t, locale } = await words();
  const rows = lapsing(only ? { ...s, grants: only } : s);
  if (rows.length === 0) return <Card className="text-ink-2">
    {t.grantsNone}</Card>;
  return <ul className="flex flex-col gap-2">{rows.map((g) =>
    <li key={`${g.client}/${g.connector}`}><Card className="p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{g.connector}</span>
        <span className="text-ink-2">{g.client}</span>
        <Badge tone={g.daysLeft < 1 ? "bad" : "warn"}>
          {g.daysLeft < 1 ? t.lapsed
            : fill(t.days, { n: g.daysLeft })}</Badge>
      </div>
      <p className="mt-1 text-xs text-ink-3">
        {dateTime(locale, g.expiresAt)}</p>
    </Card></li>)}</ul>;
}

export async function Reads({ rows, link }: { rows: ReadRow[];
  link?: boolean }) {
  const { t, locale } = await words();
  const label = (r: ReadRow) => t[`r${r.state}` as "rdone"];
  return <Card className="p-0"><ul>{rows.map((r) => <li key={r.client}
    className={"flex flex-wrap items-center justify-between gap-2 "
      + "border-b border-line p-3 last:border-0"}>
    {link ? <a href={withBase(
      `/operator/health/${encodeURIComponent(r.client)}`)}
      className="font-medium underline">{r.client}</a>
      : <span className="font-medium">{r.client}</span>}
    <span className="flex items-center gap-2 text-sm text-ink-2">
      {r.at ? dateTime(locale, r.at) : null}
      <Badge tone={r.state === "done" ? "accent"
        : r.state === "failed" ? "bad" : "warn"}>{label(r)}</Badge>
    </span></li>)}</ul></Card>;
}
