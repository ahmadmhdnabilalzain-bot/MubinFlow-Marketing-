import { getLocale, getTranslations } from "next-intl/server";
import { Ban, Wrench } from "lucide-react";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { dateTime, usd } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { TaskRow } from "../../server/data/types";

const tone = (s: string) => s === "done" ? "accent" as const
  : s === "failed" || s === "blocked" ? "bad" as const : "neutral" as const;

export async function Runs({ tasks }: { tasks: TaskRow[] }) {
  const t = await getTranslations("operator");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  if (tasks.length === 0) return <Card className={
    "text-ink-2"
  }>{t("noRuns")}</Card>;
  const name = new Map(tasks.map((x, i) => [x.id, i + 1]));
  return <ol className="flex flex-col gap-2">
    {tasks.map((k) => <li key={k.id} id={`run-${k.id}`}>
      <Card className="p-4">
        <details>
          <summary className="cursor-pointer list-none">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-ink-3">{name.get(k.id)}</span>
              <span className="font-medium">{k.agent}</span>
              <span className={
                "text-ink-2"
              }>{k.step} · {k.artifact} v{k.version}</span>
              <Badge tone={tone(k.state)}>{k.state}</Badge>
              {k.refused > 0 ? <Badge tone="warn">
                {t("refusedCalls", { n: k.refused })}</Badge> : null}
            </div>
            <p className="mt-1 text-sm text-ink-3">
              {dateTime(locale, k.startedAt ?? k.createdAt)}
              {" · "}{t("calls", { n: k.calls })}
              {" · "}{usd(locale, k.costMicros)}
              {k.beside.length > 0 ? ` · ${t("beside", {
                list: k.beside.map((b) => name.get(b)).join(", ") })}` : ""}
            </p>
          </summary>
          <p dir="auto" className="mt-3 text-sm text-ink-2">{k.todo}</p>
          {k.blockedReason ? <p className={
            "mt-2 text-sm text-bad"
          }>{k.blockedReason}</p> : null}
          {k.notes.map((n) => <div key={n.attempt} className={
            "mt-4 border-t border-line pt-3"
          }>
            <p className={
              "text-sm font-medium"
            }>
              {t("attempt", { n: n.attempt })} · {n.state}
              {n.reason ? `: ${n.reason}` : ""}</p>
            <p className={
              "text-xs text-ink-3"
            }>{n.model} · {n.turns} {t("turns")} · {n.seconds.toFixed(1)} s</p>
            <ul className="mt-2 flex flex-col gap-1">
              {n.tools.map((c, i) => <li key={i} className={
                "flex items-start gap-2 text-sm"
              }>
                {c.accepted ? <Wrench aria-hidden size={15} className={
                  "mt-1 shrink-0 text-ink-3"
                } />
                  : <Ban aria-hidden size={15} className={
                    "mt-1 shrink-0 text-bad"
                  } />}
                <span><span className={
                  "ltr-island font-mono text-[13px]"
                }>{c.name}</span>
                  {c.refusal ? <span dir="auto" className={
                    "text-bad"
                  }> — {c.refusal}</span> : null}</span>
              </li>)}
            </ul>
          </div>)}
        </details>
      </Card>
    </li>)}
  </ol>;
}
