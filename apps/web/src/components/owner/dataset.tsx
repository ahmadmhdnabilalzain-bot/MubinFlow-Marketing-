import Link from "next/link";
import { Inbox } from "lucide-react";
import { Card, EmptyState } from "../app";
import { cn } from "../../lib/cn";
import { say, show, type Dataset, type Lang, type Table, type Tone }
  from "../../owner/model";
import { UI } from "../../owner/ui-words";

const DOT: Record<Tone, string> = { plain: "text-app-text-3",
  good: "text-app-ok", warn: "text-app-warn", bad: "text-app-bad" };

/** The figures of a dataset: open figures on the canvas under a
 * hairline, not boxes. State is a 4 px glowing dot and neutral text. */
export function Kpis({ d, lang }: { d: Dataset; lang: Lang }) {
  if (d.kpis.length === 0) return null;
  return <dl className={"grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 "
    + "lg:grid-cols-4 xl:grid-cols-5"} data-testid="kpis">
    {d.kpis.map((k) => <div key={k.id} className={
      "owner-hair min-w-0 pt-4"}>
      <dt className="app-t-small flex items-center gap-2">
        <span aria-hidden className={cn("owner-dot shrink-0",
          DOT[k.tone ?? "plain"])} style={{ background: "currentColor" }} />
        {say(k.label, lang)}</dt>
      <dd className="owner-fig app-t-h2 mt-1.5 font-medium"
        data-kpi={k.id}>{show(lang, k.kind, k.value)}</dd>
    </div>)}
  </dl>;
}

const num = (k: string) => k === "int" || k === "usd" || k === "pct"
  || k === "aed";

/** One table, dense and calm; the first cell links where the table
 * names a page for the row. */
export function DataTable({ t, lang }: { t: Table; lang: Lang }) {
  return <section aria-labelledby={`t-${t.id}`} className="mt-10"
    data-testid={`table-${t.id}`}>
    <h2 id={`t-${t.id}`} className="app-t-h3 mb-1">{say(t.title, lang)}</h2>
    {t.note ? <p className="app-t-small mb-3">{say(t.note, lang)}</p>
      : <div className="mb-3" />}
    {t.rows.length === 0 ? <EmptyState title={say(UI.empty, lang)}
      icon={<Inbox size={20} strokeWidth={1.25} />} />
      : <Card className="owner-scroll overflow-x-auto p-0">
      <table className="app-t-body w-full min-w-max">
        <thead><tr className="bg-app-sunken/70">
          {t.columns.map((c) => <th key={c.key} scope="col"
            className={cn("app-t-label whitespace-nowrap px-4 py-3",
              num(c.kind) ? "text-end" : "text-start")}>
            {say(c.label, lang)}</th>)}
        </tr></thead>
        <tbody>{t.rows.map((r, n) => <tr key={n}
          className="owner-hair hover:bg-app-sunken/60">
          {t.columns.map((c, i) => <td key={c.key}
            className={cn("whitespace-nowrap px-4 py-3",
              num(c.kind) ? "text-end tabular-nums" : "text-start")}>
            {i === 0 && t.links?.[n]
              ? <Link href={t.links[n]!} className={"app-focus inline-flex "
                + "min-h-11 items-center font-medium underline "
                + "decoration-app-line-strong underline-offset-4 "
                + "hover:decoration-app-ink"}>
                {show(lang, c.kind, r[i] ?? null)}</Link>
              : show(lang, c.kind, r[i] ?? null)}</td>)}
        </tr>)}</tbody>
      </table></Card>}
  </section>;
}

export function DatasetView({ d, lang }: { d: Dataset; lang: Lang }) {
  return <>
    <Kpis d={d} lang={lang} />
    {d.tables.map((t) => <DataTable key={t.id} t={t} lang={lang} />)}
  </>;
}
