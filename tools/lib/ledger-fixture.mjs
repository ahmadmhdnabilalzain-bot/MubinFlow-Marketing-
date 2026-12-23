// A planted root for the card and supersede checks: a LEDGER.md, the
// scope file, a knowledge map of two services and, as asked, the
// supersedes map and the known list.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const put = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};

/** { ledger, scope, card, more, supersedes, known }: scope maps an id
 * to "lead", "all" or a service list; card and more map an id to its
 * cards. Returns the root. */
export function fixtureRoot(o) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ledger-fx-"));
  put(root, "LEDGER.md", o.ledger);
  put(root, "org/ledger-scope.json", JSON.stringify({ active: true,
    scope: o.scope, card: o.card ?? {}, more: o.more ?? {},
    first: [] }));
  put(root, "org/knowledge-map.json", JSON.stringify({ services: {
    website: {}, "seo-geo": {} } }));
  if (o.supersedes) put(root, "org/ledger-supersedes.json",
    JSON.stringify({ supersedes: o.supersedes }));
  if (o.known) put(root, "org/card-fidelity-known.json",
    JSON.stringify({ known: o.known, noise: o.noise }));
  return root;
}
