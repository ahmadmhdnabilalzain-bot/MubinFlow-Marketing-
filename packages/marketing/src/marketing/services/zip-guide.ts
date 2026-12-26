// The set-up guide that every website zip carries (LEDGER 4rx): a
// start page that helps the client choose a path, then one page per
// registrar, host and pointing step, in English (guide/) and in
// Arabic (guide/ar/). The text is read from the client Arabic store;
// a page is written in Arabic, right to left, only once its group has
// a passing gate record (4me): until then its Arabic page carries the
// English and says so.
import {
  marketingClientShownLines, marketingClientArabicShown,
} from "@payroll/contract";
import {
  esc, inline, linkList, renderPage, section, type Dir, type Lang,
  type Link,
} from "./zip-guide-html";
import {
  GUIDE_PAGES, GUIDE_READ_ON, GUIDE_START, guideGroup, type GuidePage,
} from "./zip-guide-pages";
import type { ZipEntry } from "./zip-write";

export type GuideOptions = {
  /** Write the Arabic pages in Arabic whatever the gate says (for the
   * live run and the tests of the right-to-left pages). */
  arabic?: boolean;
  /** The client's languages (5bf): only these pages, and no switch to
   * a language not chosen. Absent: both. */
  languages?: readonly ("en" | "ar")[] };

type Say = (key: string) => string;
type Ctx = { lang: Lang; shown: boolean; dir: Dir; start: Say;
  say: Say; keys: string[] };

const ROOT = "guide";
const LANGS: readonly Lang[] = ["en", "ar"];
const IDS = ["index", ...GUIDE_PAGES.map((p) => p.id)];
const keyOf = (id: string) => id.split(".").pop() ?? "";

/** Where a page of the guide sits in the zip. */
export const marketingGuidePath = (lang: Lang, id: string) =>
  lang === "en" ? `${ROOT}/${id}.html` : `${ROOT}/ar/${id}.html`;

/** Every path the guide holds in a zip, in both languages. */
export const MARKETING_GUIDE_PATHS: readonly string[] = LANGS
  .flatMap((l) => IDS.map((id) => marketingGuidePath(l, id)));

function speaker(group: string, lang: Lang, shown: boolean): Say {
  const rows = new Map(marketingClientShownLines(group)
    .map((l) => [keyOf(l.id), l]));
  return (key) => {
    const l = rows.get(key);
    if (!l) throw new Error(`no guide line ${group}.${key}`);
    return lang === "ar" && shown ? l.ar : l.en;
  };
}

function context(lang: Lang, group: string, o: GuideOptions): Ctx {
  const shown = lang === "ar" && (o.arabic ?? (marketingClientArabicShown(
    GUIDE_START) && marketingClientArabicShown(group)));
  return { lang, shown, dir: shown ? "rtl" : "ltr",
    start: speaker(GUIDE_START, lang, shown),
    say: speaker(group, lang, shown),
    // by number: a held line is listed after the store's own
    keys: marketingClientShownLines(group).map((l) => keyOf(l.id))
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true })) };
}

const nameOf = (p: GuidePage, c: Ctx) => p.name ?? c.start(p.label ?? "");
const hrefOf = (id: string) => `${id}.html`;
const linkTo = (c: Ctx, p: GuidePage): Link => ({ href: hrefOf(p.id),
  text: nameOf(p, c) });

function chrome(c: Ctx, id: string, o: GuideOptions) {
  const en = c.lang === "en";
  const two = (o.languages ?? LANGS).length > 1;
  const sw: Link[] = two ? [{ href: en ? `ar/${id}.html` : `../${id}.html`,
    text: c.start("other") }] : [];
  if (two && en && (o.arabic ?? marketingClientArabicShown(GUIDE_START))) {
    sw.push({ href: `ar/${id}.html`, lang: "ar", text:
      speaker(GUIDE_START, "ar", true)("lang") });
  }
  const home = { href: hrefOf("index"), text: c.start("back") };
  const banner = c.lang === "ar" && !c.shown ? c.start("pending")
    : undefined;
  return { lang: c.shown ? "ar" as Lang : "en" as Lang, dir: c.dir,
    nav: id === "index" ? sw : [home, ...sw],
    ...(banner ? { banner } : {}) };
}

function sourcesBlock(c: Ctx, p: GuidePage): string[] {
  const head = esc(c.start("sources_h")).replace("{date}",
    `<bdi dir="ltr">${GUIDE_READ_ON}</bdi>`);
  const items = p.sources.map((u) => `<li class="src"><a href="${esc(u)}`
    + `" dir="ltr">${esc(u)}</a></li>`);
  return [`<h2>${head}</h2>`, `<ul>\n${items.join("\n")}\n</ul>`];
}

const NEXT: Record<string, string | undefined> = { dns: "https",
  https: "check" };

function pageOf(p: GuidePage, lang: Lang, o: GuideOptions): string {
  const c = context(lang, guideGroup(p.id), o);
  const pick = (re: RegExp) => c.keys.filter((k) => re.test(k))
    .map((k) => inline(c.say(k)));
  const notes = pick(/^n\d+$/);
  const to = GUIDE_PAGES.find((x) => x.id === NEXT[p.id]);
  return renderPage({ ...chrome(c, p.id, o), title: c.say("title"),
    intro: c.say("intro"),
    sections: [{ heading: c.start("steps_h"), items: pick(/^s\d+$/),
      ordered: true }, ...(notes.length ? [{ heading: c.start("notes_h"),
      items: notes }] : [])],
    after: sourcesBlock(c, p),
    ...(to ? { next: { label: c.start("next"), to: [linkTo(c, to)] } }
      : {}) });
}

function pathBlock(c: Ctx, k: "d" | "h" | "c", go?: string): string {
  const link = go ? `<p><a href="#${go}">${esc(c.start(
    go === "registrars" ? "reg_h" : "host_h"))}</a></p>` : "";
  return `<h2>${esc(c.start(`${k}_h`))}</h2>\n<p>${inline(c.start(
    `${k}_t`))}</p>\n${link}`;
}

function indexOf(lang: Lang, o: GuideOptions): string {
  const c = context(lang, GUIDE_START, o);
  const of = (...k: string[]) => GUIDE_PAGES.filter((p) => k.includes(
    p.kind)).map((p) => linkTo(c, p));
  const before = section({ heading: c.start("before_h"), items: [
    "before1", "before2", "before3"].map((k) => inline(c.start(k))) });
  const extra = [before, `<p class="note">${esc(c.start("own"))}</p>`,
    pathBlock(c, "d", "registrars"),
    pathBlock(c, "h", "hosts"), pathBlock(c, "c"),
    linkList(c.start("reg_h"), "registrars", of("registrar", "both")),
    linkList(c.start("host_h"), "hosts", of("host", "both")),
    linkList(c.start("point_h"), "pointing", of("pointing")),
    `<p class="note">${esc(c.start("disclaimer"))}</p>`,
    `<p>${esc(c.start("help"))}</p>`];
  return renderPage({ ...chrome(c, "index", o), title: c.start("title"),
    intro: c.start("intro"), sections: [] }, extra);
}

/** The guide files of a zip: start page and one page per provider and
 * step, in the client's languages (both when none is said). */
export function marketingGuideFiles(o: GuideOptions = {}): ZipEntry[] {
  const langs = o.languages ?? LANGS;
  return langs.flatMap((lang) => [{ path: marketingGuidePath(lang,
    "index"), bytes: Buffer.from(indexOf(lang, o), "utf8") },
  ...GUIDE_PAGES.map((p) => ({ path: marketingGuidePath(lang, p.id),
    bytes: Buffer.from(pageOf(p, lang, o), "utf8") }))]);
}

/** The guide pages a zip lacks, from the paths it holds. A website
 * zip with any of them missing is not delivered (4rx). */
export function marketingGuideMissing(paths: readonly string[]):
  string[] {
  const has = new Set(paths);
  return MARKETING_GUIDE_PATHS.filter((p) => !has.has(p));
}
