// What the owner's dashboard and its reports are made of: one plain
// shape (a dataset of figures and tables, each word in both
// languages), read by the screens and by every export. Nothing here
// touches a store or a page.
import type { Locale } from "../i18n/config";
import { count, dateTime, pct, usd } from "../lib/format";

export type Lang = Locale;
/** A word or line in both languages. */
export type L = { en: string; ar: string };
export const l = (en: string, ar: string): L => ({ en, ar });
export const say = (x: L, lang: Lang): string => x[lang];

/** How a cell reads: usd is millionths of a dollar, pct a ratio,
 * date an ISO instant, int a whole count, aed a dirham amount. */
export type Kind = "text" | "int" | "usd" | "pct" | "date" | "aed";
export type Cell = string | number | null | L;
export type Column = { key: string; label: L; kind: Kind };
export type Tone = "good" | "warn" | "bad" | "plain";
export type Table = {
  id: string; title: L; columns: Column[]; rows: Cell[][];
  note?: L;
  /** A row's link on screen, by row index (never in an export). */
  links?: (string | null)[];
};
export type Kpi = { id: string; label: L; value: Cell; kind: Kind;
  tone?: Tone };
export type Dataset = { subject: string; title: L; lead: L;
  asOf: string; kpis: Kpi[]; tables: Table[] };

export const col = (key: string, en: string, ar: string,
  kind: Kind = "text"): Column => ({ key, label: l(en, ar), kind });

/** A cell as the reader sees it, in the language asked. */
export function show(lang: Lang, kind: Kind, v: Cell): string {
  if (v === null || v === "") return "–";
  if (typeof v === "object") return v[lang];
  if (typeof v === "string" && kind !== "date") return v;
  if (kind === "date") return dateTime(lang, String(v));
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  if (kind === "usd") return usd(lang, n);
  if (kind === "pct") return pct(lang, n, 0);
  if (kind === "aed") return `AED ${count(lang, n)}`;
  return count(lang, n);
}

/** The value of a cell for a spreadsheet: a number stays a number. */
export function sheetValue(lang: Lang, kind: Kind, v: Cell):
  string | number | null {
  if (v === null) return null;
  if (typeof v === "object") return v[lang];
  if (kind === "usd") return Number(v) / 1_000_000;
  return v;
}

export const SUBJECTS = ["overview", "clients", "client", "orders",
  "order", "health", "costs", "support", "quality", "standing",
  "agents", "rules"] as const;
export type Subject = (typeof SUBJECTS)[number];
export const isSubject = (s: unknown): s is Subject =>
  (SUBJECTS as readonly unknown[]).includes(s);
/** Subjects that need an id (a client, an order). */
export const NEEDS_ID: readonly Subject[] = ["client", "order"];

export type Filters = {
  /** Inclusive days, `YYYY-MM-DD`. */
  from?: string; to?: string;
  client?: string; agent?: string; state?: string;
  /** The client or order for the subjects that need one. */
  id?: string;
};

export const FORMATS = ["pdf", "xlsx", "csv", "screen"] as const;
export type Format = (typeof FORMATS)[number];
export const isFormat = (s: unknown): s is Format =>
  (FORMATS as readonly unknown[]).includes(s);
