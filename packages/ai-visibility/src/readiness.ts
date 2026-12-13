// A readiness reading: which AI crawlers robots.txt lets in, and
// whether each page is built to be quoted. Pure: it takes the texts it
// is given and fetches nothing. Method after rubenmarcus/aeo.js (its
// licence file is missing, so only the idea is used); the crawler
// table and the robots rules are this repository's own
// (site-look/src/audit-robots.ts, RFC 9309). A finding is a reading
// of what was seen. None says a page will be cited, or that a site is
// compliant or accepted by any engine.
import { parseHTML } from "linkedom";
import { crawlerReport, parseRobots, readStatus }
  from "../../site-look/src/audit-robots";

export type Level = "fix" | "check" | "note";
export interface Finding { level: Level; id: string; page: string | null;
  text: string }
export interface PageIn { url: string; html: string }
export interface Input {
  robots: { status: number; text: string | null };
  pages: PageIn[];
}

const f = (level: Level, id: string, page: string | null,
  text: string): Finding => ({ level, id, page, text });

const SEARCH_AND_ASK = new Set(["search", "user-request"]);

/** What robots.txt lets the named crawlers read, over the page paths. */
export function crawlerFindings(i: Input): Finding[] {
  const mode = readStatus(i.robots.status);
  if (mode === "unreachable-all-disallowed") {
    return [f("fix", "ai-robots-unreachable", null,
      `robots.txt answered ${i.robots.status}: crawlers that follow `
      + "RFC 9309 treat the whole site as off limits.")];
  }
  const paths = i.pages.map((p) => new URL(p.url).pathname);
  const rows = crawlerReport(parseRobots(i.robots.text ?? ""), paths);
  const out: Finding[] = [];
  for (const r of rows) {
    if (r.state === "allowed") continue;
    const where = r.state === "partly" ? ` on ${r.blockedPaths.join(", ")}`
      : "";
    const search = SEARCH_AND_ASK.has(r.use);
    out.push(f(search ? "fix" : "note", `ai-crawler-${r.state}`, null,
      `${r.token} (${r.owner}, ${r.use}) is ${r.state}${where}. `
      + (search ? "Pages it cannot read cannot be fetched for answers "
        + "by that product." : "Blocking training use is a choice, "
        + "not a fault.")));
  }
  return out;
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** How one page is built to be quoted. */
export function pageFindings(p: PageIn): Finding[] {
  const { document: d } = parseHTML(p.html);
  const out: Finding[] = [];
  const add = (l: Level, id: string, t: string) =>
    out.push(f(l, id, p.url, t));
  const h1 = d.querySelectorAll("h1");
  if (h1.length !== 1) add("fix", "ai-h1", `${h1.length} H1 headings; `
    + "one tells a reader and a machine what the page is about.");
  const text = d.body?.textContent ?? "";
  if (words(text) < 150) add("check", "ai-thin-html", "Under 150 words "
    + "in the HTML as served; engines that do not run scripts see little.");
  const lead = d.querySelector("h1 ~ p, main p");
  if (lead !== null && words(lead.textContent ?? "") > 70) {
    add("check", "ai-answer-first", "The first paragraph runs past 70 "
      + "words; a short direct answer first is easier to quote.");
  }
  if (d.querySelector("ul, ol, table") === null) add("note", "ai-no-list",
    "No list or table: facts in a list or table are easier to lift.");
  const lang = d.documentElement.getAttribute("lang");
  const dir = d.documentElement.getAttribute("dir");
  if (!lang) add("fix", "ai-lang", "No lang on the html element.");
  else if (lang.startsWith("ar") && dir !== "rtl") add("fix", "ai-dir",
    "Arabic page without dir=rtl.");
  if (d.querySelector("script[type='application/ld+json']") === null) {
    add("check", "ai-no-jsonld", "No JSON-LD: the entity is not stated "
      + "in structured data.");
  }
  if (d.querySelector("link[rel='canonical']") === null) add("check",
    "ai-canonical", "No canonical link.");
  if (d.querySelector("time, [itemprop='dateModified'], "
    + "meta[property='article:modified_time']") === null) add("note",
    "ai-no-date", "No visible or marked-up date; freshness is unstated.");
  return out;
}

/** The whole reading, crawlers first, then each page. */
export function readiness(i: Input): Finding[] {
  return [...crawlerFindings(i), ...i.pages.flatMap(pageFindings)];
}
