import Link from "next/link";
import { Card } from "../ui/card";
import { cn } from "../../lib/cn";
import { say, show, type Dataset, type Lang, type Table, type Tone }
  from "../../owner/model";
import { UI } from "../../owner/ui-words";

const TONE: Record<Tone, string> = { plain: "text-ink", good: "text-accent",
  warn: "text-warn", bad: "text-bad" };

/** The figures of a dataset: one calm strip of cards. */
export function Kpis({ d, lang }: { d: Dataset; lang: Lang }) {
  if (d.kpis.length === 0) return null;
  return <dl className={"grid grid-cols-2 gap-3 sm:grid-cols-3 "
    + "lg:grid-cols-4 xl:grid-cols-5"} data-testid="kpis">
    {d.kpis.map((k) => <Card key={k.id} className="p-4">
      <dt className="text-xs text-ink-3">{say(k.label, lang)}</dt>
      <dd className={cn("mt-1 text-2xl font-semibold tracking-tight "
        + "tabular-nums", TONE[k.tone ?? "plain"])}
      data-kpi={k.id}>{show(lang, k.kind, k.value)}</dd>
    </Card>)}
  </dl>;
}

/** One table, dense and calm; the first cell links where the table
 * names a page for the row. */
export function DataTable({ t, lang }: { t: Table; lang: Lang }) {
  return <section aria-labelledby={`t-${t.id}`} className="mt-8"
    data-testid={`table-${t.id}`}>
    <h2 id={`t-${t.id}`} className="mb-2 text-lg font-semibold "
      >{say(t.title, lang)}</h2>
    {t.note ? <p className="mb-2 text-sm text-ink-2">{say(t.note, lang)}</p>
      : null}
    {t.rows.length === 0 ? <Card className="text-sm text-ink-2">
      {say(UI.empty, lang)}</Card> : <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-max text-sm">
        <thead><tr className="border-b border-line bg-wash text-ink-2">
          {t.columns.map((c) => <th key={c.key} scope="col"
            className={cn("px-3 py-2 font-medium whitespace-nowrap",
              num(c.kind) ? "text-end" : "text-start")}>
            {say(c.label, lang)}</th>)}
        </tr></thead>
        <tbody>{t.rows.map((r, n) => <tr key={n}
          className="border-b border-line last:border-0 hover:bg-wash/60">
          {t.columns.map((c, i) => <td key={c.key}
            className={cn("px-3 py-2 whitespace-nowrap",
              num(c.kind) ? "text-end tabular-nums" : "text-start")}>
            {i === 0 && t.links?.[n]
              ? <Link href={t.links[n]!} className={
                "font-medium text-accent underline-offset-2 hover:underline"
              }>{show(lang, c.kind, r[i] ?? null)}</Link>
              : show(lang, c.kind, r[i] ?? null)}</td>)}
        </tr>)}</tbody>
      </table></Card>}
  </section>;
}

const num = (k: string) => k === "int" || k === "usd" || k === "pct"
  || k === "aed";

export function DatasetView({ d, lang }: { d: Dataset; lang: Lang }) {
  return <>
    <Kpis d={d} lang={lang} />
    {d.tables.map((t) => <DataTable key={t.id} t={t} lang={lang} />)}
  </>;
}
