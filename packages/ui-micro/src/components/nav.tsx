import { useState, type ReactNode } from "react";
import { microNumber, microWords } from "../strings";
import { resolveTune, type TuneSchema } from "../tune";
import { BI, Chevron, msStyle, type MicroProps } from "../shared";

export const PAGINATION_SCHEMA = [
  { key: "siblings", kind: "number", min: 0, max: 2, step: 1, def: 1,
    label: BI("Pages beside current", "الصفحات المجاورة") },
  { key: "edges", kind: "boolean", def: true,
    label: BI("Show first and last", "إظهار الأولى والأخيرة") },
] as const satisfies TuneSchema;

/** Page numbers to show; null stands for a gap ("…"). */
export function pageWindow(cur: number, total: number, sib: number,
  edges: boolean): (number | null)[] {
  const keep = new Set<number>();
  for (let i = cur - sib; i <= cur + sib; i++)
    if (i >= 1 && i <= total) keep.add(i);
  if (edges) { keep.add(1); keep.add(total); }
  keep.add(cur);
  const out: (number | null)[] = [];
  let last = 0;
  for (const n of [...keep].sort((a, b) => a - b)) {
    if (last > 0 && n - last > 1) out.push(n - last === 2 ? last + 1 : null);
    out.push(n);
    last = n;
  }
  return out;
}

export type PaginationProps = MicroProps & { total: number;
  page?: number; defaultPage?: number; onChange?: (p: number) => void };

export function Pagination(p: PaginationProps): ReactNode {
  const t = resolveTune(PAGINATION_SCHEMA, p.tune);
  const lang = p.lang ?? "en";
  const w = microWords(lang);
  const [own, setOwn] = useState(p.defaultPage ?? 1);
  const cur = Math.min(p.total, Math.max(1, p.page ?? own));
  const go = (n: number) => { setOwn(n); p.onChange?.(n); };
  const items = pageWindow(cur, p.total, Number(t["siblings"]),
    t["edges"] === true);
  return (
    <nav className="mu" aria-label={w.pagination} style={msStyle(t)}>
      <ul className="mu-pages">
        <li><button type="button" aria-label={w.previous}
          disabled={cur <= 1} onClick={() => go(cur - 1)}>
          <Chevron dir="start" /></button></li>
        {items.map((n, i) => n === null
          ? <li key={`g${i}`} className="mu-gap" aria-hidden="true">…</li>
          : <li key={n}><button type="button" onClick={() => go(n)}
            aria-label={`${w.page} ${microNumber(lang, n)}`}
            aria-current={n === cur ? "page" : undefined}>
            {microNumber(lang, n)}</button></li>)}
        <li><button type="button" aria-label={w.next}
          disabled={cur >= p.total} onClick={() => go(cur + 1)}>
          <Chevron dir="end" /></button></li>
      </ul>
    </nav>
  );
}

export const BREADCRUMB_SCHEMA = [
  { key: "separator", kind: "enum", options: ["chevron", "slash"],
    def: "chevron", label: BI("Separator", "الفاصل") },
  { key: "maxItems", kind: "number", min: 3, max: 8, step: 1, def: 4,
    label: BI("Items before collapsing", "العناصر قبل الطيّ") },
] as const satisfies TuneSchema;

export type Crumb = { label: string; href?: string };
export type BreadcrumbProps = MicroProps & { items: readonly Crumb[] };

export function Breadcrumb(p: BreadcrumbProps): ReactNode {
  const t = resolveTune(BREADCRUMB_SCHEMA, p.tune);
  const w = microWords(p.lang ?? "en");
  const [open, setOpen] = useState(false);
  const fold = !open && p.items.length > Number(t["maxItems"]);
  const shown: (Crumb | "fold")[] = fold
    ? [p.items[0]!, "fold", ...p.items.slice(-2)] : [...p.items];
  const sep = t["separator"] === "slash"
    ? <span className="mu-sep" aria-hidden="true">/</span>
    : <span className="mu-sep" aria-hidden="true"><Chevron dir="end" />
      </span>;
  return (
    <nav className="mu" aria-label={w.breadcrumb} style={msStyle(t)}>
      <ol className="mu-crumbs">
        {shown.map((c, i) => (
          <li key={c === "fold" ? "fold" : c.label}>
            {i > 0 && sep}
            {c === "fold"
              ? <button type="button" aria-label={w.showPath}
                  onClick={() => setOpen(true)}>…</button>
              : i === shown.length - 1
                ? <span aria-current="page">{c.label}</span>
                : <a href={c.href ?? "#"}>{c.label}</a>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
