// The AI-visibility files of the search pack (LEDGER 4rw): llms.txt,
// llms-full.txt, a 40-question audit sheet and a readiness score. They
// are made only from pages the geo audit read: no page read, no file.
// The sheet's five engine columns stay blank: we have not asked any
// engine, and a blank is never filled with a made-up answer. Arabic in
// llms.txt is the site's own Arabic; this file holds no Arabic of ours.
// Pure: it fetches and writes nothing.
import {
  buildPromptSet, checkLlms, ENGINES, KINDS, marketingLlmsFull,
  marketingReadinessScore, buildLlmsTxt, pageFacts,
  type Client, type Finding, type LlmsInput,
} from "../../ai-visibility/src";
import { marketingClientLine } from "@payroll/contract";
import type { BriefIn } from "./search-set";

/** What the geo audit read: the pages as served and its findings. */
export type GeoRead = { site: string; pages: { url: string; html: string }[];
  findings: Finding[] };

export const SHEET_ROWS = 40;
const ARABIC = /[\u0600-\u06FF]/;
type L = "en" | "ar";
const heading = (id: string, l: L) =>
  marketingClientLine(`search.geo.${id}`)[l];
const one = (s: string) => s.replace(/\s+/g, " ").trim();

type Seen = { url: string; html: string; title: string; note: string;
  arabic: boolean };

/** A page as the site names it: title, own description and language. */
function seen(p: { url: string; html: string }): Seen {
  const f = pageFacts(p.html);
  const note = one(f.description).slice(0, 160);
  return { ...p, title: f.title, note, arabic: /^ar\b/i.test(f.lang)
    || ARABIC.test(f.title) || ARABIC.test(note) };
}

/** The pages fit to list: on the site, named, and clean of text that
 * reads as an instruction to a model. */
function listable(read: GeoRead): Seen[] {
  const host = new URL(read.site).host;
  const out: Seen[] = [];
  for (const p of read.pages) {
    const s = seen(p);
    try {
      if (new URL(s.url, read.site).host !== host || s.title === "") {
        continue;
      }
      marketingLlmsFull(input(read.site, s.title, s.title,
        [{ title: "Pages", links: [link(s)] }]), [s]);
      out.push(s);
    } catch { /* a page that fails the checks is not listed */ }
  }
  return out;
}

const input = (site: string, title: string, summary: string,
  sections: LlmsInput["sections"]): LlmsInput => ({ site, title, summary,
  sections });

const link = (s: Seen) => ({ name: s.title, url: s.url,
  ...(s.note ? { note: s.note } : {}) });

/** llms.txt and llms-full.txt from the pages read. An Arabic site gets
 * a second summary line in its own Arabic, and its Arabic pages under
 * their own heading. */
function llmsOf(read: GeoRead, pages: Seen[], l: L): { txt: string;
  full: string } {
  const home = pages[0] as Seen;
  const host = new URL(read.site).host;
  const arPages = pages.filter((p) => p.arabic);
  const sections = [{ title: heading("pages", l),
    links: pages.filter((p) => !p.arabic).map(link) },
  { title: heading("arabicPages", l), links: arPages.map(link) }]
    .filter((s) => s.links.length > 0);
  const i = input(read.site, home.title || host,
    home.note || home.title || host, sections);
  const arLine = arPages.length === 0 ? "" : one(arPages[0]!.note
    || arPages[0]!.title);
  const clean = arLine !== "" && ARABIC.test(arLine) && checkLlms({
    ...i, summary: arLine }).length === 0;
  const add = (t: string) => clean ? t.replace(/^(> .*)$/m,
    `$1\n> ${arLine}`) : t;
  return { txt: add(buildLlmsTxt(i)),
    full: add(marketingLlmsFull(i, pages)) };
}

const cell = (v: string) => /[",\n]/.test(v)
  ? `"${v.replace(/"/g, '""')}"` : v;

/** The 40 questions of the brief, in English and Arabic. Empty when the
 * store has no words for the client's sector (never guessed). */
export function auditQuestions(b: BriefIn | undefined) {
  const words = (id: string) => {
    try { return marketingClientLine(`search.${id}`); } catch { return null; }
  };
  const sector = b ? words(`form.sector.${b.sector}`) : null;
  if (!b || !sector) return [];
  const places = b.areas.map((a) => words(`form.area.${a}`))
    .filter((w): w is { en: string; ar: string } => w !== null);
  const client: Client = { brand: { name: "client", aliases: [],
    domains: [] }, rivals: [], category: sector, places };
  const intents = KINDS.map((kind, n) => ({ id: kind, kind,
    ...(places.length > 0 ? { placeIndex: n % places.length } : {}) }));
  return buildPromptSet(client, intents).prompts.slice(0, SHEET_ROWS);
}

/** The audit sheet as CSV: 40 questions, one column for each of the five
 * engines, left blank until an answer check has really been run. */
export function auditSheetCsv(b: BriefIn | undefined, l: L = "en"):
string {
  const qs = auditQuestions(b);
  if (qs.length < SHEET_ROWS) return "";
  const head = [...["no", "language", "form", "question"]
    .map((k) => heading(k, l)), ...ENGINES];
  const rows = qs.map((q, n) => [String(n + 1), q.lang, q.form, q.text,
    ...ENGINES.map(() => "")]);
  return "\ufeff" + [head, ...rows].map((r) => r.map(cell).join(","))
    .join("\n") + "\n";
}

/** The four files, under `geo/`; none unless the audit read a page. */
export function geoFilesOf(read: GeoRead | undefined, brief: BriefIn |
  undefined, at: string, langs: readonly L[] = ["en", "ar"]):
Record<string, string> {
  // one file each, so the order's main language heads it (5bf)
  const main: L = langs.includes("en") ? "en" : "ar";
  if (!read || read.pages.length === 0) return {};
  const pages = listable(read);
  if (pages.length === 0) return {};
  const { txt, full } = llmsOf(read, pages, main);
  const files: Record<string, string> = { "geo/llms.txt": txt,
    "geo/llms-full.txt": full };
  const sheet = auditSheetCsv(brief, main);
  if (sheet !== "") files["geo/ai-audit-sheet.csv"] = sheet;
  files["geo/readiness-score.json"] = JSON.stringify({ site: read.site,
    at, ...marketingReadinessScore(read.findings),
    pagesRead: read.pages.map((p) => p.url),
    findings: read.findings.map((f) => ({ id: f.id, level: f.level,
      page: f.page })) }, null, 2) + "\n";
  return files;
}
