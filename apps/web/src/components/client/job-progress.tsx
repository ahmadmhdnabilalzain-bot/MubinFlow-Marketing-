import { getLocale, getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { Card } from "../ui/card";
import { day } from "../../lib/format";
import type { Stage, StageRow } from "../../lib/job-stage";

/** Where the job stands, in six plain steps, the current one marked.
 * The steps run down the page in a list, so the order reads the same
 * in English and in Arabic. */
export async function JobProgress({ rows, expected, paid }:
  { rows: StageRow[]; expected: string | null; paid: boolean }) {
  const t = await getTranslations("me.jobProgress");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const note = (s: Stage) => s === "paid" && !paid ? t("note.paid")
    : t(`note.${s}` as never);
  return <Card data-testid="progress">
    <h2 className="text-lg font-semibold">{t("title")}</h2>
    <ol className="mt-3 grid gap-3">{rows.map((r) =>
      <li key={r.stage} data-testid="stage" data-stage={r.stage}
        data-state={r.state}
        aria-current={r.state === "current" ? "step" : undefined}
        className="flex items-start gap-3">
        <span aria-hidden className={"mt-0.5 flex size-6 shrink-0 "
          + "items-center justify-center rounded-full border text-xs "
          + (r.state === "done" ? "border-accent bg-accent "
            + "text-accent-ink" : r.state === "current"
            ? "border-accent bg-accent-wash text-accent"
            : "border-line text-ink-3")}>
          {r.state === "done" ? <Check size={14} /> : null}</span>
        <span className="min-w-0">
          <span className={r.state === "next" ? "text-ink-3"
            : "font-medium"}>{t(`stage.${r.stage}` as never)}
            {r.state === "done" ? <span className="sr-only">
              {" "}{t("done")}</span> : null}</span>
          {r.state === "current" ? <span data-testid="stage-note"
            className="block text-sm text-ink-2">{note(r.stage)}
            {expected && r.stage !== "paid" ? <span
              data-testid="expected" className="block">
              {t("expected", { date: day(lang, expected) })}</span>
              : null}</span> : null}
        </span></li>)}</ol>
  </Card>;
}
