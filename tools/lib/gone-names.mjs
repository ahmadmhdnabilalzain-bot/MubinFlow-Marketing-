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
// word is put together here.
const SOFT = `compo${"sitor"}`;

/** Craft terms: a software feature and a trade, never a seat. */
export const CRAFT_TERMS = [
  ...["thread", "node", "nodes", "tree", "device", "devices", "modifier",
    "denoise", "glow"].map((w) => `${SOFT} ${w}`),
  ...["blender", "blender's", "cpu", "gpu", "node", "realtime",
    "viewport", "browser", "device"].map((w) => `${w} ${SOFT}`),
  `hair specialist and colo${"urist"}`,
];

/** Code of Blender and of web browsers: there the bare word is the
 * software's, so it is read past. */
export const SOFTWARE_FILES = ["engines/blender-image/",
  "packages/edit/", "packages/edit-remote/", "packages/site-runtime/",
  "skills/blender/", "evals/blender/", "skills/external/blender-",
  "skills/compositing/", "skills/film-editor/frameworks/cycles-",
  "skills/motion-design/", "evals/motion-design/", "skills/web-developer/",
  "evals/web-developer/", "skills/web-library/", "knowledge-index/",
  // made from the packs above, their file names among them
  "org/knowledge-pool.json", "org/pool-"];
export const SOFTWARE_WORD = new RegExp(`${SOFT}s?`, "gi");

// Fragments of the names: a word group with none is never hashed.
const MAYBE = /ourist|olorist|ound|omposit|ommunit|rend|osting|mail|usiness/i;
const MAYBE_AR = new RegExp([
  "\u0645\u062F\u064A\u0631", "\u0645\u062D\u0644\u0644",
  "\u0645\u0635\u0645\u0645", "\u0645\u0635\u062D\u062D",
  "\u0645\u0631\u0643\u0628"].join("|"));

/** The text without what only looks like a break or a letter: vowel
 * marks, invisible characters, width forms, escapes and entities. */
const plain = (s) => s.normalize("NFKD").replace(/[\p{Mn}\p{Cf}\u0640]/gu, "")
  .replace(/\\[nrt]|&nbsp;|%20/g, " ");

export function words(s) {
  const split = plain(s).replace(/([a-z])([A-Z])/g, "$1 $2");
  return split.toLowerCase().match(/\p{L}+/gu) ?? [];
}

const TERMS = CRAFT_TERMS.map(words).sort((a, b) => b.length - a.length);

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

/** The words with every craft term blanked. */
function blankTerms(w) {
  for (const t of TERMS) {
    for (let i = 0; i + t.length <= w.length; i++) {
      if (t.every((x, k) => w[i + k] === x)) w.fill("|", i, i + t.length);
    }
  }
  return w;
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

/** Whether this stretch of text names a removed seat. */
export function namesGone(text) {
  const w = blankTerms(words(text));
  return starts(w, w.map(() => 0), 1).length > 0;
}

/** The 1-based lines of a file's text that name a removed seat; a name
 * broken over lines is found on the first of them. */
export function goneLines(text) {
  const all = [];
  const line = [];
  text.split("\n").forEach((l, i) => {
    for (const w of words(l)) { all.push(w); line.push(i + 1); }
  });
  return [...new Set(starts(blankTerms(all), line, SPAN)
    .map((i) => line[i]))];
}
