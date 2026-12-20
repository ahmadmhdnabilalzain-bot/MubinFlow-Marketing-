// Check 4 of the full pool audit: the conflict candidates of
// pool-audit.mjs (no cap), each classified real or false with a
// reason, so a re-run gives the same count. Real ones are the fix
// list. Authority follows pool-fixes-rulings R0: the owner's ledger
// side wins; between two files the lead decides from the ledger.
import { audit } from "./pool-audit.mjs";
import { ownerItems } from "./pool-audit-owner.mjs";

const UNIT = /(\d+(?:\.\d+)?)\s*[-–]?\s*([a-zA-Z%]+)/g;
const STOPU = new Set(["of", "to", "and", "in", "a", "the", "is", "c",
  "s", "x", "px", "em", "glyph", "name", "frame", "rendered", "test",
  "keyint", "sector", ""]);
const MONEY = new RegExp("\\b(AED|USD|fees?|prices?|costs?|Fable|quote|"
  + "VAT|margin)\\b|\\$", "i");
const CODE = /(^|\s)(ffmpeg|ffprobe|-map|-c:v|-crf|bpy)\b|\bcubic-bezier\b/;
const FIXTURE = /(Checked|Re-read|Deepened|Ran) \d{4}|\[S\d+\]|beside a/;
const LEDGER = /^(LEDGER\.md|docs\/ledger\/)/;

const units = (t) => {
  const s = new Set();
  for (const [, n, u] of t.matchAll(UNIT)) {
    const k = u.toLowerCase().replace(/s$/, "");
    if (!STOPU.has(k)) s.add(`${n}|${k}`);
  }
  return s;
};

/** [verdict, reason] of a numeric candidate. */
function numeric(c) {
  const [a, b] = c.text;
  if (MONEY.test(a + b)) return ["false", "a priced worked case, not a "
    + "rule (prices are parked, R2)"];
  if (CODE.test(a + b) || FIXTURE.test(a + b)) return ["false", "a "
    + "command, a dated check or a per-type line, not one rule"];
  const wa = new Set(a.toLowerCase().match(/[a-z]{3,}/g)), shared =
    new Set(b.toLowerCase().match(/[a-z]{3,}/g)).size;
  const same = [...wa].filter((w) => b.toLowerCase().includes(w)).length;
  if (same / Math.max(wa.size, shared) < 0.85) return ["false", "the "
    + "words around the figure differ: another case, not one rule"];
  const ua = units(a), ub = units(b);
  const hit = [...ua].some((x) => !ub.has(x) && [...ub].some((y) =>
    !ua.has(y) && x.split("|")[1] === y.split("|")[1]));
  return hit ? ["real", "the same rule with a different figure"]
    : ["false", "the numbers are not the same measure"];
}

/** [verdict, reason] of a never-against-always candidate. */
function against(c) {
  if (c.at.every((x) => LEDGER.test(x))) return ["false", "the digest "
    + "and the ledger carry one entry"];
  const [a, b] = c.text.map((t) => t.toLowerCase());
  const shared = (a.match(/\w{5,}/g) ?? []).filter((w) => b.includes(w));
  return shared.length >= 5 ? ["real", `shares ${shared.slice(0, 5)
    .join(" ")}`] : ["false", "different subjects; only common words"];
}

const file = (at) => at.replace(/:\d+$/, "");

/** Every candidate with its verdict, once for the whole pool. */
function classified(ctx) {
  return ctx.shared.contra ??= (audit({ root: ctx.root, limit: Infinity })
    .conflict ?? []).map((c) => {
    const [v, why] = c.why.startsWith("same line") ? numeric(c)
      : against(c);
    return { c, v, why };
  });
}

/** The real conflicts among what one service carries; `.notes` holds
 * every candidate's verdict. */
export function contradictions(ctx) {
  const mine = new Set(ctx.entries.map((e) => e.source));
  const items = [], notes = [];
  for (const { c, v, why } of classified(ctx)) {
    if (!c.at.every((x) => mine.has(file(x)))) continue;
    const row = `${c.at[0]} | ${c.at[1]} (${c.why}): ${why}`;
    notes.push(`${v.toUpperCase()} ${row}`);
    if (v !== "real") continue;
    const side = c.at.findIndex((x) => LEDGER.test(x));
    items.push(`${row}. ${side < 0 ? "no ledger side: the lead reads "
      + "the ledger" : `the ledger side (${c.at[side]}) is right`}`
      + ` A: ${c.text[0].slice(0, 80)} B: ${c.text[1].slice(0, 80)}`);
  }
  items.push(...ownerItems(ctx));
  return Object.assign(items, { notes });
}
