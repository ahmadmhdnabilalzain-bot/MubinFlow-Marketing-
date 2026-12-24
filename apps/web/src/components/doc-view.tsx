// A document read as a page: each section from the body, tables as
// tables. The words are shown as they were written, in the language
// they were written in (`dir="auto"`); only the labels are ours.
import { getTranslations } from "next-intl/server";
import { clientBody } from "../lib/client-words";
import { cn } from "../lib/cn";

type T = (k: string) => string;
type Json = unknown;
const isObj = (v: Json): v is Record<string, Json> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isPrim = (v: Json) => v === null || ["string", "number", "boolean"]
  .includes(typeof v);

const human = (k: string) => k.replace(/([a-z0-9])([A-Z])/g, "$1 $2")
  .replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());

function Prim({ v }: { v: Json }) {
  if (typeof v === "boolean") return <>{v ? "✓" : "–"}</>;
  if (v === null || v === "") return <span className="text-ink-3">–</span>;
  return <span dir="auto" className="block whitespace-pre-line">
    {String(v)}</span>;
}

function Table({ rows, label }:
  { rows: Record<string, Json>[]; label: T }) {
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return <div className="my-3 overflow-x-auto rounded-xl border border-line">
    <table className="w-full min-w-max text-start text-sm">
      <thead className="bg-wash text-ink-2">
        <tr>{cols.map((c) => <th key={c} scope="col"
          className="px-3 py-2 text-start font-medium">{label(c)}</th>)}</tr>
      </thead>
      <tbody>{rows.map((r, i) => <tr key={i} className={
        "border-t border-line align-top"
      }>
        {cols.map((c) => <td key={c} className="px-3 py-2">
          <Cell v={r[c]} label={label} /></td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

function Cell({ v, label }: { v: Json; label: T }) {
  if (isPrim(v) || v === undefined) return <Prim v={v ?? null} />;
  if (Array.isArray(v) && v.every(isPrim)) {
    return <span dir="auto" className="block">
      {v.map(String).join(" · ")}</span>;
  }
  return <Node v={v} label={label} depth={4} />;
}

function Node({ v, label, depth }:
  { v: Json; label: T; depth: number }) {
  if (isPrim(v)) return <p className="my-1"><Prim v={v} /></p>;
  if (Array.isArray(v)) {
    if (v.length === 0) return <p className="text-ink-3">–</p>;
    if (v.every(isPrim)) {
      return <ul className="my-2 list-disc ps-5">{v.map((x, i) =>
        <li key={i}><Prim v={x} /></li>)}</ul>;
    }
    if (v.every((x) => isObj(x) && Object.values(x).every((y) =>
      isPrim(y) || (Array.isArray(y) && y.every(isPrim))))) {
      return <Table rows={v as Record<string, Json>[]} label={label} />;
    }
    return <div className="flex flex-col gap-3">{v.map((x, i) =>
      <div key={i} className="rounded-xl border border-line p-3">
        <Node v={x} label={label} depth={depth + 1} /></div>)}</div>;
  }
  return <Sections o={v as Record<string, Json>} label={label}
    depth={depth} />;
}

function Sections({ o, label, depth }:
  { o: Record<string, Json>; label: T; depth: number }) {
  const prims = Object.entries(o).filter(([, v]) => isPrim(v));
  const rest = Object.entries(o).filter(([, v]) => !isPrim(v));
  return <>
    {prims.length > 0 ? <dl className={
      "my-2 grid gap-x-4 gap-y-1 "
      + "sm:grid-cols-[minmax(8rem,14rem)_1fr]"
    }>
      {prims.map(([k, v]) => <div key={k} className="contents">
        <dt className="text-ink-2">{label(k)}</dt>
        <dd className="mb-1 sm:mb-0"><Prim v={v} /></dd></div>)}
    </dl> : null}
    {rest.map(([k, v]) => {
      const H = depth <= 2 ? "h2" : "h3";
      return <section key={k}>
        <H className={cn(depth > 3 && "text-sm")}>{label(k)}</H>
        <Node v={v} label={label} depth={depth + 1} /></section>;
    })}
  </>;
}

/** The body of a stored document, as a page. */
export async function DocView({ body }: { body: Record<string, Json> }) {
  const t = await getTranslations("docKeys");
  const label: T = (k) => t.has(k as never) ? t(k as never) : human(k);
  return <article className="doc-body">
    <Sections o={clientBody(body) as Record<string, Json>} label={label}
      depth={2} />
  </article>;
}
