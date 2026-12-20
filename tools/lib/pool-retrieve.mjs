// Per-step retrieval from a service's pool (LEDGER 4tz): the craft,
// taste and studies segments are too big to carry, so a call gets the
// top passages for its task, chosen by the words of the task, the kind
// of step and the role (a role's own packs weigh more). Each passage
// has an id (path, lines, sha) that goes on the call's pool record.
import fs from "node:fs";
import path from "node:path";
import { open, loadPool, REPO, sha16, PoolRefusal } from "./knowledge-pool.mjs";
import { loadMap } from "./pool-map.mjs";

const STOP = new Set(("about above after again also been being could "
  + "does done each from have here into just make more most must need "
  + "only other over please same should some such than that their them "
  + "then there these they this those very what when where which while "
  + "will with would your you the and for are not can use").split(" "));
const DIRS = { make: /\/(playbooks|frameworks|templates)\//,
  review: /\/(checklists)\//, plan: /\/(playbooks|frameworks)\//,
  study: /\/(examples|library)\// };

/** The words of a task worth searching for, commonest first. */
export function termsOf(text, max = 24) {
  const n = new Map();
  for (const w of String(text).toLowerCase().match(/[a-z][a-z-]{3,}/g)
    ?? []) {
    if (!STOP.has(w)) n.set(w, (n.get(w) ?? 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1]).slice(0, max).map(([w]) => w);
}

/** Passages of one text: blocks of about `size` characters, cut at
 * blank lines, each with its line range. */
export function passagesOf(text, size = 1400) {
  const out = [];
  let cur = [], from = 1, len = 0;
  const lines = text.split("\n");
  const flush = (to) => {
    if (cur.join("").trim()) out.push({ from, to,
      text: cur.join("\n").trim() });
    cur = []; len = 0;
  };
  lines.forEach((l, i) => {
    if (cur.length === 0) from = i + 1;
    cur.push(l); len += l.length + 1;
    if (len >= size && l.trim() === "") flush(i + 1);
  });
  flush(lines.length);
  return out;
}

const hits = (hay, w) => hay.split(w).length - 1;

function fileScore(f, terms, owned, kind) {
  const lo = `${f.path} ${f.title} ${f.summary}`.toLowerCase();
  let n = 0;
  for (const w of terms) n += 3 * Math.min(hits(lo, w), 2);
  if (owned) n += 4;
  if (DIRS[kind]?.test(f.path)) n += 2;
  return n;
}

function ownedPacks(root, role) {
  const owners = loadPool(root).owners ?? {};
  return new Set(Object.keys(owners).filter((p) => owners[p].includes(role)));
}

/** The top passages for a task in the segments the step kind reads.
 * { services, role, kind, query, limit, maxChars, root } */
export function retrieve(o) {
  const root = o.root ?? REPO, kind = o.kind ?? "make";
  const map = loadMap(root);
  const segs = map?.retrieve?.[kind];
  if (!segs) throw new PoolRefusal(`unknown step kind "${kind}"`);
  const terms = termsOf(o.query ?? "");
  if (terms.length === 0) return [];
  const own = ownedPacks(root, o.role);
  const files = [].concat(o.services).flatMap((s) => segs.flatMap((g) =>
    open(s, g, { root }).files.map((f) => ({ ...f, seg: `${s}/${g}` }))));
  const ranked = files.map((f) => ({ f, s: fileScore(f, terms,
    own.has(/^skills\/([\w-]+)\//.exec(f.path)?.[1]), kind) }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 14);
  const all = ranked.flatMap(({ f, s }) => passagesOf(fs.readFileSync(
    path.join(root, f.path), "utf8")).map((p) => ({ ...p, f, base: s })));
  const scored = all.map((p) => ({ ...p, score: p.base
    + terms.reduce((n, w) => n + 2 * Math.min(hits(p.text.toLowerCase(),
      w), 3), 0) })).sort((a, b) => b.score - a.score);
  return pick(scored, o.limit ?? 6, o.maxChars ?? 24000);
}

function pick(scored, limit, maxChars) {
  const out = [];
  let chars = 0;
  for (const p of scored) {
    if (out.length >= limit || chars + p.text.length > maxChars) continue;
    chars += p.text.length;
    out.push({ id: `${p.f.path}#L${p.from}-${p.to}`, sha: sha16(p.text),
      path: p.f.path, segment: p.f.seg, text: p.text, score: p.score });
  }
  return out;
}

/** The block of passages a call carries after its packs. */
export function passageBlock(passages) {
  if (passages.length === 0) return "";
  return ["## Passages of your service's pool for this task", "",
    ...passages.flatMap((p) => [`### ${p.id} (${p.sha})`, p.text, ""]),
  ].join("\n");
}
