// The pool files no call of any agent can hold and no tool reads. A file
// counts as reached when a call carries it, when the search of an
// agent's call may pick it (the right service, segment and seat), or
// when the product's code names it.
import fs from "node:fs";
import path from "node:path";
import { open } from "./knowledge-pool.mjs";
import { loadMap, plan } from "./pool-map.mjs";
import { craftPacks, NOT_SOLD, wanted } from "./pool-retrieve.mjs";
import { walk } from "./door-scan.mjs";

const PACK = /^skills\/([^/]+)\//;

/** Files no call is meant to carry, each with why. */
export const EXEMPT = [[/(^|\/)sources\.md$/,
  "a list of links: wanted() keeps it from every maker and judge"],
  [new RegExp(`^(${NOT_SOLD.join("|").replace(/\./g, "\\.")})$`),
    "about a service we do not sell: wanted() keeps it from every call"],
  [/^skills\/document-shapes\/SKILL\.md$/,
    "the index build-shapes writes of its shape files, not a guide"]];

/** Every file a pair's search may draw on. */
export function searchable(root, rows) {
  const kinds = loadMap(root).retrieve;
  const files = new Map(), out = new Set();
  for (const r of rows) {
    const kind = r.judge ? "review" : "make";
    const opened = { actions: r.ids, packs: new Set(r.must
      .map((f) => PACK.exec(f)?.[1]).filter(Boolean)) };
    const mine = craftPacks(root, r.agent);
    for (const s of r.services) {
      for (const g of kinds[kind]) {
        const key = `${s}/${g}`;
        if (!files.has(key)) files.set(key, open(s, g, { root }).files);
        for (const f of files.get(key)) {
          if (wanted(f.path, kind, opened, mine)) out.add(f.path);
        }
      }
    }
  }
  return out;
}

/** The paths the product's code names. */
export function namedByCode(root, sources) {
  const text = ["tools", "packages", "engines", "apps"]
    .flatMap((d) => walk(path.join(root, d)))
    .map((f) => fs.readFileSync(f, "utf8")).join("\n");
  return new Set(sources.filter((s) => text.includes(s)));
}

/** The pool's sources that nothing reaches. */
export function orphansOf(root, rows) {
  const sources = [...new Set(plan(root, loadMap(root)).entries
    .map((e) => e.source))];
  const got = new Set([...rows.flatMap((r) => r.carried),
    ...searchable(root, rows), ...namedByCode(root, sources)]);
  return sources.filter((s) => !got.has(s)
    && !EXEMPT.some(([re]) => re.test(s))).sort();
}
