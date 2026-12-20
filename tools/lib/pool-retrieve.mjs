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

const NEG = new Set(["no", "not", "without", "never", "except",
  "excluding", "exclude", "avoid", "skip", "nor"]);
// "X only" means the other one is out: a Latin-only brand wants no Arabic
const OPPOSITE = { latin: ["arabic"], arabic: ["latin", "english"],
  english: ["arabic"], organic: ["paid"], paid: ["organic"] };

/** The words of a task to search for, commonest first, and the words it
 * rules out: a word after "no", "not", "without"... is excluded, and
 * "<word> only" excludes its opposite and is not searched for. */
export function queryOf(text, max = 24) {
  const ws = String(text).toLowerCase().match(/[a-z][a-z-]*|[,;.:]/g) ?? [];
  const n = new Map(), out = new Set();
  const negated = new Set();
  ws.forEach((w, i) => {
    if (!NEG.has(w)) return;
    // the first content word after a negator, within three words
    for (let j = i + 1; j < Math.min(ws.length, i + 4); j++) {
      if (/^[,;.:]$/.test(ws[j])) break;
      if (ws[j].length > 2 && !STOP.has(ws[j]) && !NEG.has(ws[j])) {
        negated.add(j);
        out.add(ws[j]);
        break;
      }
    }
  });
  ws.forEach((w, i) => {
    if (/^[,;.:]$/.test(w) || negated.has(i)) return;
    const only = ws.slice(i + 1, i + 4).includes("only");
    if (only && OPPOSITE[w]) {
      OPPOSITE[w].forEach((o) => out.add(o));
      return;
    }
    if (w.length > 3 && !STOP.has(w) && !NEG.has(w)) {
      n.set(w, (n.get(w) ?? 0) + 1);
    }
  });
  const terms = [...n].filter(([w]) => !out.has(w))
    .sort((a, b) => b[1] - a[1]).slice(0, max).map(([w]) => w);
  return { terms, excluded: [...out] };
}

/** The words of a task worth searching for (see queryOf). */
export const termsOf = (text, max = 24) => queryOf(text, max).terms;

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

const packOf = (p) => /^skills\/([\w-]+)\//.exec(p)?.[1];

/** A file's score: its words, its step directory, and where it
 * belongs: the role's own pack first, then a pack of this service
 * alone, then a pack shared by a few, then the common ones (4tz). */
function fileScore(f, q, own, kind) {
  const lo = `${f.path} ${f.title} ${f.summary}`.toLowerCase();
  let n = 0;
  for (const w of q.terms) n += 3 * Math.min(hits(lo, w), 2);
  // the role's own pack is always read: its titles may not say it
  if (n === 0 && !own.has(packOf(f.path))) return 0;
  if (q.excluded.some((w) => hits(f.path.toLowerCase(), w))) return 0;
  if (own.has(packOf(f.path))) n += 14;
  const k = f.services?.length ?? 6;
  n += k <= 1 ? 5 : k <= 3 ? 3 : 0;
  if (DIRS[kind]?.test(f.path)) n += 2;
  return n;
}

function ownedPacks(root, role) {
  const owners = loadPool(root).owners ?? {};
  return new Set(Object.keys(owners).filter((p) => owners[p].includes(role)));
}

/** The top passages for a task in the segments the step kind reads.
 * { services, role, kind, query, limit, maxChars, root }. A passage
 * must carry at least two of the task's words (one for a short task)
 * and score a third of the best: fewer than `limit` come back rather
 * than a filler. */
export function retrieve(o) {
  const root = o.root ?? REPO, kind = o.kind ?? "make";
  const segs = loadMap(root)?.retrieve?.[kind];
  if (!segs) throw new PoolRefusal(`unknown step kind "${kind}"`);
  const q = queryOf(o.query ?? "");
  if (q.terms.length === 0) return [];
  const own = ownedPacks(root, o.role);
  const files = [].concat(o.services).flatMap((s) => segs.flatMap((g) =>
    open(s, g, { root }).files.map((f) => ({ ...f, seg: `${s}/${g}` }))));
  const ranked = files.map((f) => ({ f, s: fileScore(f, q, own, kind) }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 24);
  const need = q.terms.length > 2 ? 2 : 1;
  const all = ranked.flatMap(({ f, s }) => passagesOf(fs.readFileSync(
    path.join(root, f.path), "utf8")).map((p) => scorePassage(p, f, s, q,
    need))).filter(Boolean).sort((a, b) => b.score - a.score);
  const floor = (all[0]?.score ?? 0) / 3;
  return pick(all.filter((p) => p.score >= floor), o.limit ?? 6,
    o.maxChars ?? 24000);
}

function scorePassage(p, f, base, q, need) {
  const lo = p.text.toLowerCase();
  const found = q.terms.filter((w) => hits(lo, w) > 0).length;
  if (found < need) return null;
  const off = q.excluded.reduce((n, w) => n + hits(lo, w), 0);
  const score = base + q.terms.reduce((n, w) => n + 2 * Math.min(hits(lo,
    w), 3), 0) - 3 * Math.min(off, 4);
  return { ...p, f, score };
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
