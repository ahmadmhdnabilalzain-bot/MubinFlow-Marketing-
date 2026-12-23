// Check 9 of the full pool audit: a service's door carries only the
// owner rules that bind that service's client work (LEDGER 4vn). It
// reads the digest copy each service carries and fails on any rule
// card scoped to another service or to "lead", or with no scope.
import fs from "node:fs";
import path from "node:path";
import { DIGEST_FILE } from "./ledger-digest.mjs";
import { isActive, loadScope, reaches, SCOPE_FILE }
  from "./ledger-scope.mjs";

const CARD = /^- (\S+?):/;

/** Items of one service (ctx.services is [service]): the cards of its
 * digest copy that it must not carry. */
export function doorScopeItems(ctx) {
  const [s] = ctx.services, scope = loadScope(ctx.root);
  if (!scope) return [];
  const out = [];
  const copies = ctx.entries.filter((e) => e.source === DIGEST_FILE)
    .flatMap((e) => e.copies).filter((c) => c.startsWith(`pool/${s}/`));
  for (const c of copies) {
    const f = path.join(ctx.root, c);
    if (!fs.existsSync(f)) continue;
    for (const line of fs.readFileSync(f, "utf8").split("\n")) {
      const id = CARD.exec(line)?.[1];
      if (!id) continue;
      const sc = scope.scope?.[id];
      if (sc === undefined) out.push(`${s}: ${id} has no scope in `
        + SCOPE_FILE);
      else if (!reaches(sc, s)) out.push(`${s}: door holds ${id}, scoped `
        + `to ${sc === "lead" ? "lead" : [].concat(sc).join(", ")}`);
    }
  }
  return out;
}
