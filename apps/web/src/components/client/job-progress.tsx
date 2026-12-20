import { getLocale, getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { cn } from "../../lib/cn";
import { day } from "../../lib/format";
import type { Stage, StageRow } from "../../lib/job-stage";

/** Where the job stands: a dark stage card at the top of the page.
 * The current stage is the headline, six bars show the way (the
 * current one in the brand yellow), and the steps are a list, so the
 * order reads the same in English and in Arabic. */
export async function JobProgress({ rows, expected, paid, title }:
  { rows: StageRow[]; expected: string | null; paid: boolean;
    title?: string }) {
  const t = await getTranslations("me.jobProgress");
  const a = await getTranslations("app");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const note = (s: Stage) => s === "paid" && !paid ? t("note.paid")
    : t(`note.${s}` as never);
  const at = Math.max(0, rows.findIndex((r) => r.state === "current"));
  const now = rows[at];
  return <section data-testid="progress" className={cn(
    "relative isolate overflow-hidden rounded-app-sheet bg-app-ink p-6 "
    + "text-app-on-ink shadow-app-float md:p-9",
    "before:absolute before:-z-10 before:-top-24 before:-end-16 "
    + "before:size-72 before:rounded-full before:bg-app-mark/25 "
    + "before:blur-3xl")}>
    {title ? <h1 className="app-t-small !text-app-on-ink opacity-80"
      dir="auto">{title}</h1> : null}
    <p className="app-t-caption mt-1 !text-app-on-ink opacity-70">
      {a("job.heroKicker")} · {a("auth.step", { n: at + 1,
        total: rows.length })}</p>
    {now ? <h2 className="app-t-display mt-1 !text-app-on-ink">
      {t(`stage.${now.stage}` as never)}</h2> : null}
    {now ? <p data-testid="stage-note" className={
      "app-t-body mt-2 max-w-prose !text-app-on-ink opacity-85"}>
      {note(now.stage)}
      {expected && now.stage !== "paid" ? <span data-testid="expected"
        className="mt-2 block font-semibold opacity-100">
        {t("expected", { date: day(lang, expected) })}</span>
        : null}</p> : null}
    <ol className="m-0 mt-6 grid list-none grid-cols-6 gap-1.5 p-0">
      {rows.map((r) => <li key={r.stage} data-testid="stage"
        data-stage={r.stage} data-state={r.state}
        aria-current={r.state === "current" ? "step" : undefined}>
        <span aria-hidden className={cn("block h-1.5 rounded-full",
          r.state === "done" ? "bg-app-on-ink" : r.state === "current"
            ? "bg-app-mark" : "bg-app-on-ink/25")} />
        <span className={cn("mt-2 hidden items-center gap-1 text-[0.75rem] "
          + "leading-4 md:flex ar:text-[0.875rem] ar:leading-[1.7]",
        r.state === "current" ? "font-semibold" : "opacity-65")}>
          {r.state === "done" ? <Check size={12} aria-hidden
            strokeWidth={3} /> : null}
          {t(`stage.${r.stage}` as never)}</span>
        <span className="sr-only">{t(`stage.${r.stage}` as never)}
          {r.state === "done" ? ` ${t("done")}` : ""}</span>
      </li>)}</ol>
  </section>;
}
