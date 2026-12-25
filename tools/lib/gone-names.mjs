// Finds a name of a removed seat in any text, without spelling one: the
// names are kept as SHA-256 hashes of their normalised words
// (tools/org-23-gone.json). A true craft term that happens to hold one
// of those words is listed below and taken out before the search.
import crypto from "node:crypto";
import fs from "node:fs";

// Media and fonts hold no prose, and are most of the repository's bytes.
const MEDIA = new RegExp("\\.(png|jpe?g|webp|avif|gif|ico|mp4|webm|mov|m4s"
  + "|mp3|wav|m4a|woff2?|ttf|otf|glb|hdr|bin)$", "i");

/** A file's text, "" for media; a zero byte hides nothing elsewhere. */
export const textOf = (file, bytes) => (MEDIA.test(file) ? ""
  : bytes.toString("utf8").replaceAll("\0", ""));

const GONE = new Set(JSON.parse(fs.readFileSync(
  new URL("../org-23-gone.json", import.meta.url), "utf8")));
const LONGEST = 5;
// The most lines one name is taken to be broken over.
const SPAN = 5;

// The finder's own files must not show a name either, so the software's
// word is put together here, and written as \u00a7 in the list of uses.
const SOFT = `compo${"sitor"}`;

/** The file names of the Blender guides, cited by filed records: the one
 * allowance that holds in any file, and only with the ".md". */
export const CRAFT_TERMS = ["keying masks", "nodes alpha math filters",
  "nodes color", "nodes io", "nodes matte transform"]
  .map((n) => `${SOFT} ${n} md`)
  .concat(`three d ${SOFT} handoffs md`);

// the trade's word, for the salon worker of the client's sectors
const TRADE = `colo${"urist"}`;
// "~" parts a word in the list, so that the list itself names no seat
const spelt = (s) => s.replaceAll("~", "").replaceAll("\u00a7", SOFT)
  .replaceAll("\u00a4", TRADE);

/** File by file, the exact phrases in which a word is about software or a
 * trade (tools/org-23-software.json). No folder and no pack has a blanket.
 * A new use is added there, phrase by phrase, by whoever writes it. */
export const LISTED = new Map(Object.entries(JSON.parse(fs.readFileSync(
  new URL("../org-23-software.json", import.meta.url), "utf8")))
  .map(([f, phrases]) => [spelt(f), phrases.map(spelt)]));

// Fragments of the names: a word group with none is never hashed.
const MAYBE = new RegExp(["ourist|olorist|ound|omposit|ommunit|rend|osting",
  "mail|usiness|kit|seat|agent|cost|crm|omm"].join("|"), "i");
const MAYBE_AR = new RegExp([
  "\u0645\u062F\u064A\u0631", "\u0645\u062D\u0644\u0644",
  "\u0645\u0635\u0645\u0645", "\u0645\u0635\u062D\u062D",
  "\u0645\u0631\u0643\u0628", "\u0645\u0647\u0646\u062f\u0633",
  "\u0645\u0633\u0648", "\u0641\u0646\u0627\u0646",
  "\u062e\u0635\u0627"].join("|"));

const point = (hex, base = 16) => {
  const n = parseInt(hex, base);
  return n <= 0x10ffff ? String.fromCodePoint(n) : " ";
};
const percent = (run) => {
  try { return decodeURIComponent(run); } catch { return " "; }
};

/** The text as its reader sees it: string escapes, entities and percent
 * codes read, and no vowel mark, invisible character or width form. */
const plain = (s) => s
  .replace(/(["'`])[ \t]*\+[ \t]*\1/g, "")
  .replace(/\\u\{([0-9a-fA-F]+)\}|\\u([0-9a-fA-F]{4})|\\x([0-9a-fA-F]{2})/g,
    (m, b, u, x) => point(b ?? u ?? x))
  .replace(/\\[nrtfv]/g, " ")
  .replace(/&#x([0-9a-fA-F]+);/g, (m, h) => point(h))
  .replace(/&#(\d+);/g, (m, d) => point(d, 10))
  .replace(/&[a-zA-Z]{2,8};/g, " ")
  .replace(/(?:%[0-9a-fA-F]{2})+/g, percent)
  .normalize("NFKD").replace(/[\p{Mn}\p{Cf}\u0640]/gu, "");

export function words(s) {
  const split = plain(s).replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2");
  return split.toLowerCase().match(/\p{L}+/gu) ?? [];
}

const longest = (phrases) => phrases.map(words)
  .sort((a, b) => b.length - a.length);
const ANYWHERE = longest(CRAFT_TERMS);
const termsOf = (file) => (LISTED.has(file)
  ? [...longest(LISTED.get(file)), ...ANYWHERE] : ANYWHERE);

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const known = new Map();
const isGone = (gram) => {
  let gone = known.get(gram);
  if (gone === undefined) {
    gone = GONE.has(sha(gram));
    if (known.size > 1e6) known.clear();
    known.set(gram, gone);
  }
  return gone;
};

// Whether a word holds a fragment of a name, asked once a word.
const seen = new Map();
const hasFragment = (w) => {
  let has = seen.get(w);
  if (has === undefined) {
    has = MAYBE.test(w) || MAYBE_AR.test(w);
    seen.set(w, has);
  }
  return has;
};

/** The words with every allowed phrase blanked. A possessive after it
 * makes it a person, so it stays. */
function blankTerms(w, file) {
  // matched against the words as they stand, so phrases may overlap
  const out = [...w];
  for (const t of termsOf(file)) {
    for (let i = 0; i + t.length <= w.length; i++) {
      if (w[i + t.length] !== "s" && t.every((x, k) => w[i + k] === x)) {
        out.fill("|", i, i + t.length);
      }
    }
  }
  return out;
}

/** The index of every word that starts a removed seat's name, the name
 * ending within `span` lines of it. */
function starts(w, line, span) {
  const out = [];
  const flag = w.map(hasFragment);
  // the last word, at or before i + LONGEST - 1, that holds a fragment
  let near = -1;
  for (let i = 0, ahead = 0; i < w.length; i++) {
    for (; ahead < w.length && ahead < i + LONGEST; ahead++) {
      if (flag[ahead]) near = ahead;
    }
    if (near < i) continue;
    let gram = "";
    let has = false;
    for (let j = i; j < i + LONGEST && j < w.length; j++) {
      if (w[j] === "|" || line[j] - line[i] >= span) break;
      gram = j === i ? w[j] : `${gram} ${w[j]}`;
      has ||= flag[j];
      if (has && isGone(gram)) { out.push(i); break; }
    }
  }
  return out;
}

/** Whether this stretch of text, in this file, names a removed seat. */
export function namesGone(text, file) {
  const w = blankTerms(words(text), file);
  return starts(w, w.map(() => 0), 1).length > 0;
}

// a line that ends inside a word: a hyphen, or a string still to be added
const CUT = /(?:\p{L}-|\p{L}["'`]\s*\+)\s*$/u;

/** The words of the lines and the line of each; with `join`, a word cut by
 * a hyphen at a line's end is put back together. */
function stream(lines, join) {
  const all = [];
  const line = [];
  let cut = false;
  lines.forEach((l, i) => {
    const w = words(join && cut ? l.replace(/^\s*["'`]/, "") : l);
    if (cut && w.length) all[all.length - 1] += w.shift();
    for (const x of w) { all.push(x); line.push(i + 1); }
    if (join) cut = CUT.test(l);
  });
  return { all, line };
}

/** The 1-based lines of a file's text that name a removed seat; a name
 * broken over lines is found on the first of them. */
export function goneLines(text, file) {
  const lines = text.split("\n");
  const cut = lines.some((l) => CUT.test(l));
  const found = new Set();
  for (const join of cut ? [false, true] : [false]) {
    const { all, line } = stream(lines, join);
    for (const i of starts(blankTerms(all, file), line, SPAN)) {
      found.add(line[i]);
    }
  }
  return [...found].sort((a, b) => a - b);
}
