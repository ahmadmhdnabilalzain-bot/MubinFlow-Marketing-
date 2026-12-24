// Part of check 4: pack lines that state the opposite of a figure or a
// ban the owner's ledger fixed (pool-fixes-rulings R0: the ledger
// wins). The candidate finder of pool-audit.mjs compares files with
// each other; these probes compare them with the owner's own words.
// A line that is itself the prohibition (never, banned, not...) is not
// a hit.
import fs from "node:fs";
import path from "node:path";

const re = (...p) => new RegExp(p.join(""), "i");
const NEG = re("\\b(never|banned?|bans?|not|no|refus\\w+|remove\\w*|",
  "forbid\\w*|don't|do not|without|except|instead of|rather than|",
  "old|was|were|drop\\w*|replac\\w*|stop\\w*|avoid\\w*|reject\\w*|",
  "outside|unlike|than)\\b");
const LEDGERS = new Set(["LEDGER.md", "docs/ledger/rules-in-force.md"]);

/** The package prices the owner has set; at 0 there is none (5ca). */
const setPrices = () => (JSON.parse(fs.readFileSync(
  process.env.MARKETING_PRICES_FILE
  ?? new URL("../../org/prices.json", import.meta.url), "utf8")).items ?? [])
  .filter((x) => x.price > 0 && x.id.startsWith("social-package-"))
  .map((x) => String(x.price).replace(/(?=\d{3}$)/, ",?"));

/** The line with a figure the text holds back until cost is measured
 * taken out: no selling price may stand in the text (5ca). */
const untold = (line, next = "") => {
  const rest = setPrices().reduce((text, n) => text.replace(
    new RegExp(`AED ?${n}\\b`, "g"), ""), line);
  return /cost is measured|price held/i.test(`${line} ${next}`)
    ? rest.replace(/AED ?3,000\b/g, "") : rest;
};

/** [owner entry, what it fixed, pattern, only these sources, and what
 * to take out of a line first]. */
export const PROBES = [
  ["4ud/4pa", "pictures only through Nano Banana 3; video makers Muse "
    + "Video 2.0 and Happy Wan: no other generator is taught",
  re("\\b(Higgsfield|Kling|Seedance|Runway|Midjourney|Firefly|Hunyuan)",
    "\\b")],
  ["4sg", "no stock or free-library photographs",
    re("\\b(use|source|choose|pick|download|buy)\\w* (free |licensed |",
      "royalty-free )?stock (photos?|images?|photography)")],
  ["4qq/4qy", "pricing is parked: no AED figure or worked fee in the "
    + "costing pack", re("\\bAED ?\\d|\\d ?AED\\b"),
  /costing-analyst/, untold]];

/** One item per pack line against an owner entry. */
export function ownerItems(ctx) {
  const seen = new Set(), out = [];
  for (const e of ctx.entries) {
    if (seen.has(e.source) || LEDGERS.has(e.source)
      || e.segment === "studies" || !/\.(md|txt)$/.test(e.source)) continue;
    seen.add(e.source);
    const lines = fs.readFileSync(path.join(ctx.root, e.source), "utf8")
      .split("\n");
    lines.forEach((line, i) => {
      for (const [id, fixed, pat, only, strip] of PROBES) {
        if (only && !only.test(e.source)) continue;
        const read = strip ? strip(line, lines[i + 1]) : line;
        if (pat.test(read) && !NEG.test(line)) out.push(`${e.source}:`
          + `${i + 1} | owner ${id} (${fixed}): ${line.trim()
            .slice(0, 100)}`);
      }
    });
  }
  return out;
}
