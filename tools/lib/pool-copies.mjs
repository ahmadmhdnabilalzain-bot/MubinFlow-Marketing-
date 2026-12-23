// The generated copies of the pool (LEDGER 4tx): each source file is
// copied into every service it serves, under
// pool/<service>/<segment>/<source path>, with a header naming the
// source and its sha. Copies are written by tools/build-pool.mjs and
// never edited by hand; `copyFaults` finds every copy that is missing,
// stale, hand-edited or has no source.
import fs from "node:fs";
import path from "node:path";
import { POOL_DIR, header, parseCopy, sha16, isJson, sidecar,
  stripScoped } from "./pool-map.mjs";
import { DIGEST_FILE } from "./ledger-digest.mjs";
import { serviceDigest } from "./ledger-scope.mjs";

const want = (root, entries) => {
  const m = new Map();
  for (const e of entries) {
    for (const c of e.copies) {
      m.set(c, e);
      if (isJson(e.source)) m.set(`${c}.pool`, { ...e, side: true });
    }
  }
  return m;
};

/** The body of a service's copy: the source without the items that
 * bind other services only (the map's `scoped`, LEDGER 4tz). */
const bodyOf = (root, c, e) => {
  if (e.source === DIGEST_FILE) {
    // a service's digest holds only the rule cards its work needs (4vn)
    const own = serviceDigest(root, c.split("/")[1]);
    if (own) return Buffer.from(own);
  }
  const src = fs.readFileSync(path.join(root, e.source));
  if (!e.cuts?.length || isJson(e.source)) return src;
  const svc = c.split("/")[1];
  const text = stripScoped(src.toString("utf8"), e.source, [svc],
    { scoped: e.cuts });
  return Buffer.from(text);
};

const bytesOf = (root, c, e) => {
  if (e.side) return Buffer.from(sidecar(e.source, e.sha));
  const body = bodyOf(root, c, e);
  return isJson(e.source) ? body
    : Buffer.concat([Buffer.from(header(e.source, e.sha)), body]);
};

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, out); else out.push(p);
  }
  return out;
}

const rel = (root, f) => path.relative(root, f).split(path.sep).join("/");

/** Writes every copy and removes copies that should not exist. */
export function writeCopies(root, entries) {
  const exp = want(root, entries);
  for (const [c, e] of exp) {
    const out = bytesOf(root, c, e);
    const f = path.join(root, c);
    if (fs.existsSync(f) && fs.readFileSync(f).equals(out)) continue;
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, out);
  }
  for (const f of walkFiles(path.join(root, POOL_DIR))) {
    if (!exp.has(rel(root, f))) fs.rmSync(f);
  }
  prune(path.join(root, POOL_DIR));
}

function prune(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) prune(path.join(dir, e.name));
  }
  if (fs.readdirSync(dir).length === 0 && path.basename(dir) !== POOL_DIR) {
    fs.rmdirSync(dir);
  }
}

/** Faults of the copies: [] when every copy is exactly its source. */
export function copyFaults(root, entries) {
  const faults = [], exp = want(root, entries);
  for (const [c, e] of exp) {
    const f = path.join(root, c);
    if (!fs.existsSync(f)) { faults.push(`${c}: copy missing`); continue; }
    if (isJson(e.source)) {
      if (!fs.readFileSync(f).equals(bytesOf(root, c, e))) {
        faults.push(`${c}: differs from its source (stale or hand edit)`);
      }
      continue;
    }
    const cp = parseCopy(fs.readFileSync(f, "utf8"));
    if (!cp || cp.source !== e.source) {
      faults.push(`${c}: header does not name ${e.source}`);
    } else if (cp.sha !== e.sha) {
      faults.push(`${c}: stale, source changed`);
    } else if (!Buffer.from(cp.body).equals(bodyOf(root, c, e))) {
      faults.push(`${c}: differs from its source (hand edit)`);
    }
  }
  for (const f of walkFiles(path.join(root, POOL_DIR))) {
    const r = rel(root, f);
    if (!exp.has(r)) faults.push(`${r}: copy with no mapped source`);
  }
  return faults;
}

/** Writes one service's missing or stale copies (never prunes). */
export function refreshService(root, entries, service) {
  const mine = entries.filter((e) => e.services.includes(service))
    .map((e) => ({ ...e, copies: e.copies.filter((c) =>
      c.startsWith(`${POOL_DIR}/${service}/`)) }));
  for (const [c, e] of want(root, mine)) {
    const out = bytesOf(root, c, e), f = path.join(root, c);
    if (fs.existsSync(f) && fs.readFileSync(f).equals(out)) continue;
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, out);
  }
}
