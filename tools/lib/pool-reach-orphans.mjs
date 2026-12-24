// The pool files no call of any agent can hold and no tool reads. A file
// counts as reached when a call carries it, when the search of an
// agent's call may pick it (the right service, segment and seat), or
// when the product's code names it.
import fs from "node:fs";
import path from "node:path";
import { open } from "./knowledge-pool.mjs";
import { loadMap, plan } from "./pool-map.mjs";
import { ownedPacks, wanted } from "./pool-retrieve.mjs";
import { walk } from "./door-scan.mjs";

const PACK = /^skills\/([^/]+)\//;

/** Every file a pair's search may draw on. */
export function searchable(root, rows) {
  const kinds = loadMap(root).retrieve;
  const files = new Map(), out = new Set();
  for (const r of rows) {
    const kind = r.judge ? "review" : "make";
    const opened = { actions: r.ids, packs: new Set(r.must
      .map((f) => PACK.exec(f)?.[1]).filter(Boolean)) };
    const mine = new Set([...ownedPacks(root, r.agent), r.agent]);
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
  return sources.filter((s) => !got.has(s)).sort();
}
