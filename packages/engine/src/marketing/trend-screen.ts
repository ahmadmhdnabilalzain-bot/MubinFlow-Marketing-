// The sensitivity screen with red gates: religion, royals, politics,
// tragedy and other brands' crises, in English and Arabic, over the
// words of a tag, a sound's title and lyrics, captions and news
// headlines. Any hit is a stop until the blind reader clears it
// (trend-read.ts; no person is asked); text
// in a language not screened here is "not known", which is a stop,
// never a "no". Within the rules we hold: this is not a clearance.
import { marketingArabicNormalise } from "./arabic-normalise";
import { TREND_GATES, type TrendGate } from "./trend-screen-data";

export type TrendText = {
  /** Where the words came from: tag, sound, lyrics, caption, news. */
  source: string; text: string;
  /** The language the caller knows it to be, if known. */
  lang?: string;
};
export type TrendHit = { gate: TrendGate; term: string; source: string };
export type TrendNotKnown = { source: string; why: string };
export type TrendScreenResult = { stop: boolean; hits: TrendHit[];
  notKnown: TrendNotKnown[]; gates: TrendGate[]; say: string };

const PREFIX = /^[وفبلك]/;
const forms = (tokens: string[]) => [tokens, tokens.map(
  (t) => t.replace(/^ال(?=.{2})/, "")), tokens.map((t) => t.replace(
  PREFIX, "").replace(/^ال(?=.{2})/, "")).filter((t) => t.length > 1)]
  .map((f) => ` ${f.join(" ")} `);
const norm = (s: string) => marketingArabicNormalise(s);
const strip = (t: string) => norm(t).split(" ").map(
  (w) => w.replace(/^ال(?=.{2})/, "")).join(" ");

const TERMS = Object.entries(TREND_GATES).flatMap(([g, t]) =>
  [...t.en, ...t.ar].map((term) => ({ gate: g as TrendGate, term,
    key: ` ${strip(term)} ` })));

const SCRIPTS = ["Devanagari", "Bengali", "Tamil", "Thai", "Cyrillic",
  "Han", "Hangul"];
const OTHER_SCRIPT = new RegExp(
  `[${SCRIPTS.map((x) => `\\p{Script=${x}}`).join("")}]`, "u");
const ARABIZI = /\b[357][a-z]{2,}|[a-z][2357][a-z]/i;
const SCREENED = new Set(["en", "ar"]);

function unknown(t: TrendText): string | undefined {
  if (t.lang && !SCREENED.has(t.lang.toLowerCase())) return `the text is `
    + `in "${t.lang}", which this screen does not read`;
  if (OTHER_SCRIPT.test(t.text)) return "the text holds a script this "
    + "screen does not read";
  if (ARABIZI.test(t.text)) return "Arabic in Latin letters may be "
    + "present; the blind reader must read it";
  return undefined;
}

/** Screens the words; each text is read by its own words only. */
export function trendScreen(texts: TrendText[]): TrendScreenResult {
  const hits: TrendHit[] = [], notKnown: TrendNotKnown[] = [];
  for (const t of texts) {
    const why = unknown(t);
    if (why) notKnown.push({ source: t.source, why });
    const tokens = norm(t.text).split(" ").filter(Boolean);
    const fs = forms(tokens);
    const found = new Set<string>();
    for (const e of TERMS) {
      if (fs.some((f) => f.includes(e.key)) && !found.has(e.gate
        + e.term)) { found.add(e.gate + e.term);
        hits.push({ gate: e.gate, term: e.term, source: t.source }); }
    }
  }
  const gates = [...new Set(hits.map((h) => h.gate))];
  const stop = hits.length > 0 || notKnown.length > 0;
  return { stop, hits, notKnown, gates, say: say(gates, notKnown.length,
    stop) };
}

function say(gates: TrendGate[], n: number, stop: boolean): string {
  if (!stop) return "no red gate hit within the word lists we hold; "
    + "the blind reader still answers the seven questions";
  return `stop until the blind reader clears it: ${gates.length
    ? `red gates ${gates.join(", ")}` : "no gate hit"}${n
    ? `; ${n} text(s) not known (a stop, never a no)` : ""}`;
}
