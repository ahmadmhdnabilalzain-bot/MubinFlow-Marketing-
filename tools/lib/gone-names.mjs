// Finds a name of a removed seat in any text, without spelling one: the
// names are kept as SHA-256 hashes of their normalised words
// (tools/org-23-gone.json). A true craft term that happens to hold one
// of those words is listed below and taken out before the search.
import crypto from "node:crypto";
import fs from "node:fs";

const GONE = new Set(JSON.parse(fs.readFileSync(
  new URL("../org-23-gone.json", import.meta.url), "utf8")));
const LONGEST = 4;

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

// Fragments of the names, to skip lines that cannot hold one.
const MAYBE = /ourist|olorist|ound|omposit|ommunit|rend|osting|mail|usiness/i;
const MAYBE_AR = /مدير|محلل|مصمم|مصحح|مركب/;

export function words(s) {
  const split = s.replace(/([a-z])([A-Z])/g, "$1 $2");
  const bare = split.normalize("NFKD").replace(/[\p{Mn}ـ]/gu, "");
  return bare.toLowerCase().match(/\p{L}+/gu) ?? [];
}

const TERMS = CRAFT_TERMS.map((t) => words(t).join(" "))
  .sort((a, b) => b.length - a.length);

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const known = new Map();
const isGone = (gram) => {
  if (!known.has(gram)) known.set(gram, GONE.has(sha(gram)));
  return known.get(gram);
};

/** Whether this stretch of text names a removed seat. */
export function namesGone(text) {
  let joined = ` ${words(text).join(" ")} `;
  for (const t of TERMS) joined = joined.replaceAll(` ${t} `, " | ");
  return joined.split("|").some((part) => {
    const w = part.trim().split(" ");
    for (let i = 0; i < w.length; i++) {
      for (let n = 1; n <= LONGEST && i + n <= w.length; n++) {
        if (isGone(w.slice(i, i + n).join(" "))) return true;
      }
    }
    return false;
  });
}

/** The 1-based lines of a file's text that name a removed seat; a name
 * broken over two lines is found on the first of them. */
export function goneLines(text) {
  const lines = text.split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const two = `${lines[i]} ${lines[i + 1] ?? ""}`;
    if (!MAYBE.test(two) && !MAYBE_AR.test(two)) continue;
    if (namesGone(two) && !(namesGone(lines[i + 1] ?? "")
      && !namesGone(lines[i]))) out.push(i + 1);
  }
  return out;
}
