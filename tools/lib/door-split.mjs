// The door split (LEDGER 4vn): what a service's door carried of the
// owner's rules before (the whole digest, less the entries cut for the
// lead) against what it carries now (its own rule cards), for the sizes
// table and for arm A of the door A/B (tools/door-ab.mjs --split).
import fs from "node:fs";
import path from "node:path";
import { DIGEST_FILE } from "./ledger-digest.mjs";
import { header, loadMap, sha16, stripScoped } from "./pool-map.mjs";
import { runFull } from "./pool-audit-full.mjs";
import { copyPath } from "./pool-map.mjs";
import { cardsDigest } from "./ledger-scope.mjs";
import { tokensOf } from "./token-count.mjs";

/** The digest text a door carried before the split: the whole digest
 * less the items the map scoped away from the service. */
export function oldDoorText(root, service) {
  const whole = fs.readFileSync(path.join(root, DIGEST_FILE), "utf8");
  const cuts = (loadMap(root).scoped ?? []).filter((c) =>
    c.file === DIGEST_FILE);
  return stripScoped(whole, DIGEST_FILE, [service], { scoped: cuts });
}

/** The digest text a door carries now. */
export const newDoorText = (root, service) => cardsDigest(root,
  [service]);

/** The text of a service's digest copy before and after the split. */
export function oldCopyText(root, service) {
  const whole = fs.readFileSync(path.join(root, DIGEST_FILE));
  return header(DIGEST_FILE, sha16(whole)) + oldDoorText(root, service);
}
export function newCopyText(root, service) {
  const whole = fs.readFileSync(path.join(root, DIGEST_FILE));
  return header(DIGEST_FILE, sha16(whole)) + newDoorText(root, service);
}

/** { from, to }: replace the new digest by the old one in a door text
 * to make today's door (arm A) out of the split door. */
export const splitSwap = (root, service) => ({
  from: newDoorText(root, service), to: oldDoorText(root, service) });

/** Per service: the digest bytes before and after, and the door in
 * tokens before and after (the digest is the only part that moves).
 * `doorTokens` is check 8's now; `active` says which side it is. */
export function sizeRows(root, doorTokens, services, active = true) {
  return services.map((s) => {
    const [oldText, newText] = [oldCopyText(root, s), newCopyText(root, s)];
    const before = Buffer.byteLength(oldText);
    const after = Buffer.byteLength(newText);
    const gap = tokensOf(oldText) - tokensOf(newText);
    return { service: s, digestBefore: before, digestAfter: after,
      tokensAfter: active ? doorTokens[s] : doorTokens[s] - gap,
      tokensBefore: active ? doorTokens[s] + gap : doorTokens[s] };
  });
}

/** Check 8's door sizes in tokens, by service. */
export function doorTokens(root) {
  const door = runFull({ root, only: [8] }).find((x) => x.n === 8);
  return Object.fromEntries(door.sizes.split("; ").map((p) => {
    const [s, t] = p.split(" ");
    return [s, Number(t)];
  }));
}

export const copyOf = (service) => copyPath(service, "order-steps",
  DIGEST_FILE);

/** The new ceiling of a door: its size now plus 5 per cent. */
export const ceilingOf = (tokens) => Math.ceil(tokens * 1.05);

/** The sizes section of docs/verification/w-door-split.txt. */
export function sizesText(rows) {
  const line = (r) => `${r.service}: digest ${r.digestBefore} -> `
    + `${r.digestAfter} bytes; door ${r.tokensBefore} -> `
    + `${r.tokensAfter} tokens (${r.tokensBefore - r.tokensAfter} fewer);`
    + ` ceiling ${ceilingOf(r.tokensAfter)}`;
  return ["DOOR SIZES (LEDGER 4vn): the owner rules a door carries, "
    + "before (the whole digest of the entries not cut for the lead) and "
    + "after (the service's own rule cards). Tokens are check 8's, at "
    + "four characters to a token; the new ceiling is the size now plus "
    + "5 per cent.", "", ...rows.map(line), ""].join("\n");
}
