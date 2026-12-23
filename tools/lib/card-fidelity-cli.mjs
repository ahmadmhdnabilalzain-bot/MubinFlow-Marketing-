// `node tools/pool.mjs fidelity [--write-known]`: the clauses of the
// ledger entries that their cards drop, for the lead. The list goes to
// lab/private/pool-audit/card-fidelity-all.txt (kept out of the
// repository); --write-known rewrites org/card-fidelity-known.json,
// the list check 11 holds new drops against.
import fs from "node:fs";
import path from "node:path";
import { repoDrops, knownText, loadKnown, loadNoise, KNOWN_FILE }
  from "./card-fidelity.mjs";

export function run(args, root = process.cwd()) {
  const drops = repoDrops(root);
  const lines = drops.map((d) => `${d.id} [${d.fp}] ${d.clause}`);
  const dir = path.join(root, "lab/private/pool-audit");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "card-fidelity-all.txt"),
    `${lines.join("\n")}\n`);
  const known = loadKnown(root), noise = loadNoise(root);
  if (args.includes("--seed") || (args.includes("--write-known")
    && !known.size)) {
    fs.writeFileSync(path.join(root, KNOWN_FILE),
      knownText(drops, noise));
    console.log(`wrote ${KNOWN_FILE}: every drop is known`);
  } else if (args.includes("--write-known")) {
    const kept = drops.filter((d) => known.get(d.id)?.has(d.fp));
    fs.writeFileSync(path.join(root, KNOWN_FILE),
      knownText(kept, noise));
    console.log(`wrote ${KNOWN_FILE}: ${kept.length} rows kept, `
      + `${drops.length - kept.length} new drops not added`);
  }
  for (const l of lines) console.log(l);
  console.log(`${drops.length} clauses of ${new Set(drops.map((d) =>
    d.id)).size} cards (lab/private/pool-audit/card-fidelity-all.txt)`);
}
