import { BellRing } from "lucide-react";
import type { Alert } from "@payroll/marketing-watch";
import { Badge } from "../../ui/badge";
import { Card } from "../../ui/card";
import { dateTime } from "../../../lib/format";
import { words } from "./text";

const tone = (s: Alert["severity"]) => s === "critical" ? "bad" as const
  : s === "warn" ? "warn" as const : "neutral" as const;

export async function Alerts({ alerts }: { alerts: Alert[] }) {
  const { t, locale } = await words();
  if (alerts.length === 0) return <Card className="text-ink-2">
    {t.alertsNone}</Card>;
  return <ul aria-label={t.alerts} className="flex flex-col gap-2">
    {alerts.map((a) => <li key={a.id}><Card className="p-4">
      <div className="flex flex-wrap items-center gap-2">
        <BellRing size={16} aria-hidden className="text-ink-3" />
        <Badge tone={tone(a.severity)}>{a.severity}</Badge>
        <span className="font-medium">{a.rule}</span>
        {Object.entries(a.sends).map(([n, s]) => <Badge key={n}
          tone={s.state === "sent" ? "accent" : "warn"}>
          {n}: {s.state === "sent" ? t.sent : s.state === "refused"
            ? t.refused : t.failed}</Badge>)}
      </div>
      <p dir="auto" className="mt-1 text-sm text-ink-2">{a.message}</p>
      <p className="mt-1 text-xs text-ink-3">
        {dateTime(locale, a.raisedAt)}
        {a.client ? ` · ${a.client}` : ""}</p>
    </Card></li>)}
  </ul>;
}
