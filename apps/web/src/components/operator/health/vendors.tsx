import { AlertOctagon } from "lucide-react";
import type { HealthSnapshot } from "@payroll/marketing-watch";
import { vendorUse } from "@payroll/marketing-watch";
import { Badge } from "../../ui/badge";
import { Card } from "../../ui/card";
import { fill } from "../../../lib/health-text";
import { dateTime, day, num } from "../../../lib/format";
import { Meter } from "./meter";
import { words } from "./text";

export async function Vendors({ s }: { s: HealthSnapshot }) {
  const { t, locale } = await words();
  return <ul className="grid gap-3 md:grid-cols-2">
    {s.vendors.map((v) => {
      const use = vendorUse(v, s.at);
      const tone = use === "ok" ? "ok" as const
        : use === "near" ? "warn" as const : "bad" as const;
      const word = use === "refusing" && v.refusedUntil
        ? fill(t.refusing, { t: dateTime(locale, v.refusedUntil) })
        : t[use];
      return <li key={`${v.vendor}/${v.key}`}><Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">{v.vendor}
            <span className="ms-2 text-sm font-normal text-ink-3">
              {v.key}</span></p>
          <Badge tone={tone === "ok" ? "accent"
            : tone === "warn" ? "warn" : "bad"}>
            {use === "refusing" ? <AlertOctagon size={13} aria-hidden />
              : null}{word}</Badge>
        </div>
        <div className="mt-3 flex flex-col gap-3">
          <Meter label={`${v.unit} ${t.perMinute}`} used={v.minute.used}
            limit={v.minute.limit} tone={tone}
            shown={`${num(locale, v.minute.used)} / ${num(locale,
              v.minute.limit)}`} />
          <Meter label={`${v.unit} ${t.perDay}`} used={v.day.used}
            limit={v.day.limit} tone={tone}
            shown={`${num(locale, v.day.used)} / ${num(locale,
              v.day.limit)}`} />
        </div>
        <p className="mt-3 text-xs text-ink-3">
          {v.loweredTo !== null ? `${fill(t.lowered, {
            n: num(locale, v.loweredTo) })} · ` : ""}
          {fill(t.readFrom, { d: day(locale, v.limitsReadAt) })}</p>
      </Card></li>;
    })}
  </ul>;
}
