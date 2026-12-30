// The set-up guide as one document (LEDGER 4rx, 5ei): what stands in
// it and in which order. The text is read from the client Arabic store,
// one group per section; a section is written in Arabic, right to left,
// only once its group has a passing gate record (4me): until then it
// carries the English and the Arabic guide says so.
import {
  marketingClientShownLines, marketingClientArabicShown,
} from "@payroll/contract";
import { marketingGuideHost, type GuideAnswer, type GuideHost }
  from "./zip-guide-client";
import { esc } from "./zip-guide-html";
import {
  GUIDE_PAGES, GUIDE_READ_ON, GUIDE_START, guideGroup, type GuidePage,
} from "./zip-guide-pages";

export type Lang = "en" | "ar";
export type GuideOptions = {
  /** Write the Arabic in Arabic whatever the gate says (for the live
   * run and the tests of the right-to-left pages). */
  arabic?: boolean;
  /** The client's languages (5bf): only these PDFs. Absent: both. */
  languages?: readonly Lang[];
  /** Where the client said their site is (5ei). */
  answer?: GuideAnswer };

type Say = (key: string, vars?: Record<string, string>) => string;
export type Voice = { shown: boolean; say: Say; keys: string[] };

const keyOf = (id: string) => id.split(".").pop() ?? "";

/** A left-to-right run (a file name, a button, a date) kept in its own
 * order inside right-to-left words: the engine reads the isolate
 * characters, not a span's `dir`. */
const ltr = (s: string) => `\u2066${s}\u2069`;
/** Text with `names` and `buttons` set as left-to-right runs. */
const inline = (s: string) => s.split("`").map((part, i) => i % 2 === 1
  ? ltr(esc(part)) : esc(part)).join("");

/** The lines of one group in the language the reader gets. */
export function marketingGuideVoice(group: string, lang: Lang,
  o: GuideOptions): Voice {
  const shown = lang === "ar"
    && (o.arabic ?? marketingClientArabicShown(group));
  const rows = new Map(marketingClientShownLines(group)
    .map((l) => [keyOf(l.id), l]));
  return { shown,
    // by number: a held line is listed after the store's own
    keys: [...rows.keys()].sort((a, b) => a.localeCompare(b, "en",
      { numeric: true })),
    say: (key, vars = {}) => {
      const l = rows.get(key);
      if (!l) throw new Error(`no guide line ${group}.${key}`);
      return (shown ? l.ar : l.en).replace(/\{(\w+)\}/g,
        (m, n: string) => vars[n] ?? m);
    } };
}

const dirOf = (v: Voice) => v.shown ? "rtl" : "ltr";
/** A block of one group's words, set in that group's direction. */
const block = (v: Voice, html: string, style = "") =>
  `<div dir="${dirOf(v)}" lang="${v.shown ? "ar" : "en"}" style="`
  + `display:block;direction:${dirOf(v)};${style}">${html}</div>`;
const p = (text: string, style = "") =>
  `<p style="margin:0 0 7px;${style}">${inline(text)}</p>`;
const heading = (text: string, size: number) =>
  `<p style="font-size:${size}px;font-weight:700;margin:18px 0 8px;`
  + `break-after:avoid">${inline(text)}</p>`;
/** A label stays on the page of the lines it names. */
const label = (text: string) =>
  p(text, "font-weight:700;break-after:avoid");
const rows = (items: readonly string[], mark: (i: number) => string) =>
  items.map((t, i) => "<div style=\"display:flex;flex-direction:row;"
    + "gap:7px;margin:0 0 5px;break-inside:avoid\">"
    + `<span>${mark(i)}</span><span style="flex:1">${inline(t)}</span>`
    + "</div>").join("");
const BOX = "border:1px solid #c8a24a;background-color:#f4efe3;"
  + "padding:10px 14px;margin:12px 0;border-radius:6px";

/** An Arabic name keeps its own word order inside an English block
 * (a section whose Arabic is shown, listed by one whose is held). */
const ownWay = (t: string) =>
  /\p{Script=Arabic}/u.test(t) ? `\u2067${t}\u2069` : t;
const nameOf = (page: GuidePage, lang: Lang, o: GuideOptions) => ownWay(
  page.name ?? (page.label
    ? marketingGuideVoice(GUIDE_START, lang, o).say(page.label)
    : marketingGuideVoice(guideGroup(page.id), lang, o).say("title")));

/** The client's own sections first; the rest keep their order: hosts,
 * then registrars, then connecting and checking. */
export function marketingGuideOrder(a: GuideAnswer = {}): GuidePage[] {
  const host = marketingGuideHost(a);
  const first = host?.is === "named" ? host.first : [];
  const rank = (x: GuidePage) => {
    const at = first.indexOf(x.id);
    if (at >= 0) return at;
    return x.kind === "pointing" ? 30
      : x.kind === "registrar" ? 20 : 10;
  };
  return [...GUIDE_PAGES].sort((x, y) => rank(x) - rank(y));
}

function sectionHtml(page: GuidePage, lang: Lang, o: GuideOptions): string {
  const v = marketingGuideVoice(guideGroup(page.id), lang, o);
  const start = marketingGuideVoice(GUIDE_START, lang, o);
  const pick = (re: RegExp) => v.keys.filter((k) => re.test(k))
    .map((k) => v.say(k));
  const notes = pick(/^n\d+$/);
  const sources = page.sources.length ? block(start,
    label(start.say("sources_h",
    { date: `\`${GUIDE_READ_ON}\`` }))) + block({ ...v, shown: false },
    page.sources
    .map((u) => p(u, "word-break:break-all")).join(""),
  "font-size:9px;color:#555") : "";
  return block(v, heading(v.say("title"), 17) + p(v.say("intro")))
    + block(v, rows(pick(/^s\d+$/), (i) => `${i + 1}.`))
    + (notes.length ? block(start, label(start.say("notes_h")))
      + block(v, rows(notes, () => "•")) : "")
    + sources;
}

/** What the client told us, in a box of its own; nothing for none. */
function answerHtml(host: GuideHost | null, lang: Lang,
  o: GuideOptions): string {
  const v = marketingGuideVoice(guideGroup("more"), lang, o);
  const titleOf = (id: string) => nameOf(GUIDE_PAGES.find((x) =>
    x.id === id) as GuidePage, lang, o);
  const has = o.answer?.hasWebsite;
  const lines = [
    ...(host?.is === "none-yet" ? [v.say("none_yet")] : []),
    ...(host?.is === "named" ? [v.say(host.known ? "yours"
      : "yours_unknown", { host: host.name.replace(/`/g, "'"),
      section: titleOf(host.first[0] as string) })] : []),
    ...(has === true ? [v.say("has_site", { section: titleOf("back") })]
      : has === false ? [v.say("no_site")] : [])];
  if (!lines.length) return "";
  return block(v, heading(v.say("yours_h"), 15)
    + lines.map((l) => p(l)).join(""), BOX);
}

function openingHtml(lang: Lang, o: GuideOptions): string {
  const s = marketingGuideVoice(GUIDE_START, lang, o);
  const paths = ["d", "h", "c"].map((k) => heading(s.say(`${k}_h`), 13)
    + p(s.say(`${k}_t`))).join("");
  const pending = lang === "ar" && !s.shown ? block(s, p(s.say("pending")),
    BOX) : "";
  return pending + block(s, heading(s.say("title"), 24)
    + p(s.say("intro")) + p(s.say("own"), "font-weight:700"))
    + answerHtml(marketingGuideHost(o.answer ?? {}), lang, o)
    + block(s, heading(s.say("before_h"), 15) + rows(["before1", "before2",
      "before3"].map((k) => s.say(k)), () => "•") + paths);
}

/** The list of what is in the guide, in the order it stands. */
function contentsHtml(order: readonly GuidePage[], lang: Lang,
  o: GuideOptions): string {
  const v = marketingGuideVoice(guideGroup("more"), lang, o);
  return block(v, heading(v.say("contents_h"), 15)
    + rows(order.map((x) => nameOf(x, lang, o)), (i) => `${i + 1}.`));
}

function closingHtml(lang: Lang, o: GuideOptions): string {
  const v = marketingGuideVoice(guideGroup("more"), lang, o);
  const s = marketingGuideVoice(GUIDE_START, lang, o);
  return block(v, heading(v.say("write_h"), 17) + p(v.say("write"))
    + p(v.say("write_safe"), "font-weight:700"))
    + block(s, p(s.say("disclaimer"), "font-size:10px;color:#555"));
}

/** The whole guide in one language. */
export function marketingGuideHtml(lang: Lang, o: GuideOptions = {}):
  string {
  const s = marketingGuideVoice(GUIDE_START, lang, o);
  const order = marketingGuideOrder(o.answer);
  const body = openingHtml(lang, o) + contentsHtml(order, lang, o)
    + order.map((x) => sectionHtml(x, lang, o)).join("")
    + closingHtml(lang, o);
  return block(s, body, "font-size:11.5px;line-height:1.6;color:#1b1b1f;"
    + "text-align:start");
}

export const marketingGuideTitle = (lang: Lang, o: GuideOptions = {}) =>
  (marketingGuideVoice(GUIDE_START, lang, o).say("title"));
