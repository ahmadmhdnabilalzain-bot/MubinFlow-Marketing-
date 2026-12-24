// A settled answer (org/settled/more-*.json) is a record for the lead,
// not a guide: it is exempt from reach only once it stands in the file it
// settles. A place still carrying its old words is listed.
import fs from "node:fs";
import path from "node:path";

const ROWS = ["entries", "items", "questions", "settled"];
// only a place that is a pool file: a guide some call may carry
const POOL = /^(skills|docs\/(standards|research|benchmarks|references))\//;
const flat = (s) => [].concat(s).join(" ").replace(/\s+/g, " ").trim()
  .toLowerCase();

/** Old words that rightly stand, the answer being written beside them:
 * [record, file, why]. */
export const STANDS = [
  ["more-copywriter.json", "skills/copywriter/owner-terms.md",
    "an open question for the owner: the old line stands until answered"],
  ["more-creative.json", "skills/creative-director/examples/najma-counci"
    + "l-record.md", "the settled template allows one vendor for two models"],
  ["more-line-17.json", "skills/community-manager/examples/cover-budget-hibr"
    + ".md", "the top says these windows are the client's own people's"],
  ["more-line-36.json", "skills/ppc-specialist/playbooks/linkedin.md",
    "the line is the settled floor itself"],
  ["more-line-50.json", "skills/media-generation/muse-prompting.md",
    "a vendor limit per request; our rule stands beside it"],
  ["more-logo.json", "skills/app-marketing/SKILL.md",
    "the page says advice only, not on our list"],
  ["more-logo.json", "skills/out-of-home/SKILL.md",
    "the page says advice only, not on our list"],
  ["more-rules.json", "skills/compliance/consumer-protection.md",
    "the law's own words; the language question of 5bf follows"],
  ["more-sound.json", "skills/video-editing/rhythm-by-format.md",
    "the figure stands with its settled condition"],
];

/** The file and the old words of one place, or null when it names none. */
export function placeOf(p) {
  if (Array.isArray(p)) {
    return { file: p[0].replace(/:[\d-]+$/, ""), says: p[1] };
  }
  const at = p.at ? p.at.replace(/:\d+$/, "") : null;
  const file = at ?? [p.dir, `${p.file ?? ""}${p.name ?? ""}`]
    .filter(Boolean).join("/");
  return file && p.says ? { file, says: p.says } : null;
}

/** Every place whose old words still stand, as { record, id, file }. */
export function unwritten(root, dir = "org/settled") {
  const out = [];
  for (const name of fs.readdirSync(path.join(root, dir)).sort()) {
    if (!/^more-.*\.json$/.test(name)) continue;
    const doc = JSON.parse(fs.readFileSync(path.join(root, dir, name)));
    for (const e of ROWS.flatMap((k) => Array.isArray(doc[k]) ? doc[k] : [])) {
      for (const p of (e.places ?? []).map(placeOf)) {
        if (!p || !POOL.test(p.file)) continue;
        if (STANDS.some(([r, f]) => r === name && f === p.file)) continue;
        const f = path.join(root, p.file);
        // a quote is wrapped over several strings
        const old = flat(p.says).replace(/[.;,:]+$/, "");
        const text = fs.existsSync(f) && fs.statSync(f).isFile()
          ? flat(fs.readFileSync(f, "utf8")) : null;
        if (text === null) {
          out.push({ record: name, id: e.id, file: p.file, why: "no file" });
        } else if (old && text.includes(old)) {
          out.push({ record: name, id: e.id, file: p.file,
            why: "old words stand" });
        }
      }
    }
  }
  return out;
}
