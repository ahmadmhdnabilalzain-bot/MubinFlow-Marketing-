import { percent, type CostRow } from "@payroll/marketing-watch";
import { withBase } from "../../../lib/base-path";
import { Badge } from "../../ui/badge";
import { Card } from "../../ui/card";
import { aed } from "../../../lib/format";
import { Meter } from "./meter";
import { words } from "./text";

export async function CostList({ rows, label, link }: {
  rows: CostRow[]; label: string;
  link?: (name: string) => string }) {
  const { t, locale } = await words();
  return <Card>
    <h3 className="mb-3 text-sm font-medium text-ink-2">{label}</h3>
    <ul className="flex flex-col gap-4">{rows.map((c) => {
      const p = percent(c.spentAed, c.budgetAed);
      const tone = p === null || p < 80 ? "ok" as const
        : p < 100 ? "warn" as const : "bad" as const;
      return <li key={c.name}>
        <div className="mb-1 flex flex-wrap items-center gap-2">
          {link ? <a href={withBase(link(c.name))}
            className="font-medium underline">
            {c.name}</a> : <span className="font-medium">{c.name}</span>}
          {p !== null && p >= 100 ? <Badge tone="bad">{t.over}</Badge>
            : p !== null && p >= 80 ? <Badge tone="warn">{t.at80}</Badge>
              : null}
        </div>
        <Meter label={`${c.name} ${t.budget}`} used={c.spentAed}
          limit={c.budgetAed ?? 0} tone={tone}
          shown={`${aed(locale, c.spentAed)}${c.budgetAed !== null
            ? ` / ${aed(locale, c.budgetAed)}` : ""}`} />
      </li>;
    })}</ul>
  </Card>;
}
