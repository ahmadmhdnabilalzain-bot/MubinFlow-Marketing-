import { getLocale, getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { Card, CardHeader } from "../app";
import { cn } from "../../lib/cn";
import { day } from "../../lib/format";
import type { Stage, StageRow } from "../../lib/job-stage";

/** Where the job stands, in six plain steps, the current one marked.
 * The steps run down the page in a list, so the order reads the same
 * in English and in Arabic; the line between them flips with it. */
export async function JobProgress({ rows, expected, paid }:
  { rows: StageRow[]; expected: string | null; paid: boolean }) {
  const t = await getTranslations("me.jobProgress");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const note = (s: Stage) => s === "paid" && !paid ? t("note.paid")
    : t(`note.${s}` as never);
  return <Card data-testid="progress">
    <CardHeader level={2} title={t("title")} />
    <ol className="m-0 list-none p-0">{rows.map((r, i) =>
      <li key={r.stage} data-testid="stage" data-stage={r.stage}
        data-state={r.state}
        aria-current={r.state === "current" ? "step" : undefined}
        className="relative flex gap-3 pb-5 last:pb-0">
        {i < rows.length - 1 ? <span aria-hidden className={cn(
          "absolute start-3 top-6 -bottom-0 w-px -translate-x-1/2 "
          + "rtl:translate-x-1/2", r.state === "done"
          ? "bg-app-ink" : "bg-app-line-strong")} /> : null}
        <span aria-hidden className={cn("grid size-6 shrink-0 "
          + "place-items-center rounded-full", r.state === "done"
          ? "bg-app-ink text-app-on-ink" : "bg-app-surface "
            + (r.state === "current" ? "shadow-app-ring-focus"
              : "shadow-app-ring-strong"))}>
          {r.state === "done" ? <Check size={14} strokeWidth={2.5} />
            : r.state === "current" ? <span className={
              "size-2 rounded-full bg-app-mark"} /> : null}</span>
        <span className="min-w-0 flex-1 pt-0.5">
          <span className={cn("app-t-label block", r.state === "next"
            && "text-app-text-3")}>{t(`stage.${r.stage}` as never)}
            {r.state === "done" ? <span className="sr-only">
              {" "}{t("done")}</span> : null}</span>
          {r.state === "current" ? <span data-testid="stage-note"
            className="app-t-small mt-0.5 block">{note(r.stage)}
            {expected && r.stage !== "paid" ? <span
              data-testid="expected" className="mt-1 block font-medium
              text-app-ink">
              {t("expected", { date: day(lang, expected) })}</span>
              : null}</span> : null}
        </span></li>)}</ol>
  </Card>;
}
