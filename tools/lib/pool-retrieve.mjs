// Per-step retrieval from a service's pool (LEDGER 4tz): the craft,
// taste and studies segments are too big to carry, so a call gets the
// top passages for its task, chosen by the words of the task, the kind
// of step and the role (a role's own packs weigh more). Each passage
// has an id (path, lines, sha) that goes on the call's pool record.
import fs from "node:fs";
import path from "node:path";
import { open, loadPool, noteFor, REPO, sha16, PoolRefusal }
  from "./knowledge-pool.mjs";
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

// words a task uses for what the pool calls something else, so a
// request for "Egyptian slang" reaches the dialect rules (4rh, 4uy)
const SAME = { slang: ["dialect", "register"], colloquial: ["dialect",
  "register"], egyptian: ["dialect"], levantine: ["dialect"],
  khaleeji: ["dialect"], emirati: ["dialect"] };

/** A word without its plural, so "leads" finds "lead flows". */
const stem = (w) => w.length < 5 ? w : w.endsWith("ies")
  ? `${w.slice(0, -3)}y` : /(ss|us|is)$/.test(w) ? w
    : w.endsWith("s") ? w.slice(0, -1) : w;

/** The words of a task to search for, commonest first, and the words it
 * rules out: a word after "no", "not", "without"... is excluded, and
 * "<word> only" excludes its opposite and is not searched for. */
export function queryOf(text, max = 24) {
  const raw = String(text).match(/[A-Za-z][A-Za-z-]*|[,;.:]/g) ?? [];
  // an upper-case acronym (GEO, AEO, KPI) is a term though it is short
  const acro = new Set(raw.filter((w) => /^[A-Z]{3,}$/.test(w))
    .map((w) => w.toLowerCase()));
  const ws = raw.map((w) => w.toLowerCase());
  const n = new Map(), out = new Set();
  const negated = new Set();
  ws.forEach((w, i) => {
    // "when not to composite" names the work; it does not rule it out
    if (!NEG.has(w) || ws[i + 1] === "to") return;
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
    if ((w.length > 3 || acro.has(w)) && !STOP.has(w) && !NEG.has(w)) {
      n.set(w, (n.get(w) ?? 0) + 1);
      for (const x of SAME[w] ?? []) if (!n.has(x)) n.set(x, 1);
    }
  });
  const terms = [...n].filter(([w]) => !out.has(w))
    .sort((a, b) => b[1] - a[1]).slice(0, max).map(([w]) => w);
  // the pool is written in English: a task in Arabic alone would find
  // nothing, so it is searched as an Arabic task
  if (!terms.length && !out.has("arabic") && /\p{Script=Arabic}{3}/u
    .test(String(text))) terms.push("arabic");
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

export const packOf = (p) =>
  /^skills\/((?:external\/)?[\w-]+)\//.exec(p)?.[1];

const HEADS = new Map();
/** What a file says about itself: its path, title and summary and the
 * opening of its text, past the "Verified:" line (the indexed summary
 * is often only that date), lower case, kept for the process. */
function selfOf(root, f, size = 1600) {
  const key = `${f.path}@${f.sha}`;
  if (!HEADS.has(key)) {
    let t = "";
    try {
      t = fs.readFileSync(path.join(root, f.path), "utf8");
    } catch { /* a missing file has no head */ }
    t = t.replace(/^#.*\n/, "").replace(/^\s*Verified:.*$/m, "");
    HEADS.set(key, { meta: `${f.path} ${f.title} ${f.summary}`
      .toLowerCase(), head: t.slice(0, size).toLowerCase() });
  }
  return HEADS.get(key);
}

/** How telling each task word is: a word in few files of the pool
 * (licence, composite) weighs more than one in most (owner, dubai).
 * From 0.1 (everywhere) to 2 (one file). */
function weights(files, q, root) {
  const df = new Map(q.terms.map((w) => [w, 0]));
  for (const f of files) {
    const t = selfOf(root, f);
    for (const w of q.terms) {
      if (t.meta.includes(w) || t.head.includes(w)) df.set(w, df.get(w) + 1);
    }
  }
  const n = files.length + 1;
  return new Map(q.terms.map((w) => [w, Math.min(2, Math.max(0.1,
    2 * Math.log(n / (df.get(w) + 1)) / Math.log(n)))]));
}

/** A file's score: its words (each by how telling it is), its step
 * directory, and where it belongs: the role's own pack first, then a
 * pack of this service alone, then a pack shared by a few, then the
 * common ones (4tz). */
function fileScore(f, q, own, kind, wt, root) {
  const t = selfOf(root, f);
  let n = 0;
  for (const w of q.terms) {
    n += wt.get(w) * (3 * Math.min(hits(t.meta, w), 2)
      + 1.5 * Math.min(hits(t.head, w), 2));
  }
  // the role's own pack is always read: its titles may not say it
  if (n === 0 && !own.has(packOf(f.path))) return 0;
  if (q.excluded.some((w) => hits(f.path.toLowerCase(), w))) return 0;
  return n + bonusOf(f, own, kind, q.terms);
}

// the film editor owns the sound pack too: its pages get the own-pack
// weight only for a task that speaks of sound, or they crowd out picture
const SOUND = new RegExp("sound|audio|voice|music|loud|sonic|duck|mix|"
  + "whoosh|riser|foley|sfx");
const ownWeight = (f, own, terms) => (!own.has(packOf(f.path))
  || (packOf(f.path) === "sound-design" && !terms.some((w) => SOUND.test(w)))
  ? 0 : 14);

/** What a file's place adds. */
function bonusOf(f, own, kind, terms) {
  const k = f.services?.length ?? 6;
  return ownWeight(f, own, terms) + (k <= 1 ? 5 : k <= 3 ? 3 : 0)
    + (DIRS[kind]?.test(f.path) ? 6 : 0);
}

export function ownedPacks(root, role) {
  const owners = loadPool(root).owners ?? {};
  return new Set(Object.keys(owners).filter((p) => owners[p].includes(role)));
}

/** The packs that are a seat's own craft: its name's, and those it owns
 * that not every seat owns (a pack of all is no one craft's). */
export function craftPacks(root, role) {
  const owners = loadPool(root).owners ?? {};
  const seats = new Set(Object.values(owners).flat()).size;
  return new Set([role, ...[...ownedPacks(root, role)]
    .filter((p) => owners[p].length < seats)]);
}

// packs every craft may read from, beside those of the opened guides
export const SHARED = ["compliance", "uae-market", "industry-playbooks",
  "taste"];
// pages of one craft inside a pack of many: the actions that need them
const CRAFTS = [
  [/(^|[-/])(voice|sound|music|sonic)/,
    /voice|sound|talking|film|motion/],
  [/amazon|noon|marketplace|retail-media|pmax|[-/]ads[-.]/, /ad-copy/],
];
const otherCraft = (file, actions) => CRAFTS.some(([page, needs]) =>
  page.test(file) && !actions.some((a) => needs.test(a)));

/** Pages about what we do not sell (4uf, 4vi): in the pool, sent to no
 * call. */
export const NOT_SOLD = ["skills/platform-specs/email.md",
  "skills/platform-specs/sms-segments.md",
  "skills/platform-specs/ads/dooh.md"];
/** A list of links teaches a maker or a judge nothing; with `opened`
 * (the call's actions and the packs of the guides they opened) another
 * craft's page is out. The seat's own pack (skills/<seat>/) is not
 * another craft, though its pages of a craft the call does not do stay
 * out. `mine`
 * is the seat's craft packs (craftPacks), or the seat's name. */
export function wanted(file, kind, opened, mine) {
  if (NOT_SOLD.includes(file)) return false;
  if (kind !== "study" && /(^|\/)sources\.md$/.test(file)) return false;
  if (!opened) return true;
  const pack = packOf(file);
  const own = typeof mine === "string" ? pack === mine : mine?.has(pack);
  return (!pack || own || opened.packs.has(pack)
    || SHARED.includes(pack)) && !otherCraft(file, opened.actions);
}

/** The pool's files a task of this role and step kind may be given
 * passages from, by path. { services, role, kind, opened, root }. */
export function allowedFiles(o) {
  const root = o.root ?? REPO, kind = o.kind ?? "make";
  const segs = loadMap(root)?.retrieve?.[kind];
  if (!segs) throw new PoolRefusal(`unknown step kind "${kind}"`);
  const mine = craftPacks(root, o.role);
  return new Map([].concat(o.services).flatMap((s) => segs.flatMap((g) =>
    open(s, g, { root }).files.map((f) => [f.path, { ...f,
      seg: `${s}/${g}` }])))
    .filter(([p]) => wanted(p, kind, o.opened, mine)));
}

/** The top passages for a task in the segments the step kind reads.
 * { services, role, kind, query, limit, maxChars, root }. A passage
 * must carry at least two of the task's words (one for a short task)
 * and score a third of the best: fewer than `limit` come back rather
 * than a filler. */
export function retrieve(o) {
  const root = o.root ?? REPO, kind = o.kind ?? "make";
  const allowed = allowedFiles({ ...o, root, kind });
  const q0 = queryOf(o.query ?? "");
  if (q0.terms.length === 0) return [];
  // matched by stem, so "leads" finds "lead flows"
  const q = { ...q0, terms: [...new Set(q0.terms.map(stem))],
    excluded: [...new Set(q0.excluded.map(stem))] };
  const own = ownedPacks(root, o.role);
  const files = [...allowed.values()];
  const wt = weights(files, q, root);
  const ranked = files.map((f) => ({ f,
    s: fileScore(f, q, own, kind, wt, root) }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 24);
  const need = q.terms.length > 2 ? 2 : 1;
  const all = ranked.flatMap(({ f, s }) => passagesOf(
    pageOf(root, f.path)).map((p) => scorePassage(p, f, s, q,
    need, wt, bonusOf(f, own, kind, q.terms)))).filter(Boolean)
    .sort((a, b) => b.score - a.score);
  // the floor judges what the task's words found, not where the file sits
  const floor = Math.max(...all.map((p) => p.ev), 0) / 3;
  return pick(all.filter((p) => p.ev >= floor), o.limit ?? 12,
    o.maxChars ?? 24000, ranked.slice(0, 6).map((x) => x.f.path));
}

/** A page the index lists and the disk lacks reads as empty: the work
 * goes on, and the action's gap says what is missing (4zo). */
const pageOf = (root, file) => {
  const p = path.join(root, file);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
};

function scorePassage(p, f, base, q, need, wt, bonus) {
  const lo = p.text.toLowerCase();
  const found = q.terms.filter((w) => hits(lo, w) > 0).length;
  if (found < need) return null;
  const off = q.excluded.reduce((n, w) => n + hits(lo, w), 0);
  const score = base + q.terms.reduce((n, w) => n + 2 * wt.get(w)
    * Math.min(hits(lo, w), 3), 0) - 3 * Math.min(off, 4);
  return { ...p, f, score, ev: score - bonus };
}

/** The passages to carry. The best passage of each best-ranked file
 * (`lead`) comes first, so a top file is not crowded out by the many
 * passages of another; at most `per` come from one file; and `spare`
 * places are kept for packs not yet seen, so another pack's rule for
 * the same task (a platform's Arabic register next to the editor's) is
 * not shut out by the role's own pack (4uy). */
function pick(scored, limit, maxChars, lead = [], per = 2, spare = 3) {
  const out = [], from = new Map(), seen = new Set();
  let chars = 0;
  const take = (p) => {
    if (out.length >= limit || out.includes(p)) return;
    if (chars + p.text.length > maxChars) return;
    if ((from.get(p.f.path) ?? 0) >= per) return;
    from.set(p.f.path, (from.get(p.f.path) ?? 0) + 1);
    seen.add(packOf(p.f.path));
    chars += p.text.length;
    out.push(p);
  };
  const first = lead.map((f) => scored.find((p) => p.f.path === f))
    .filter(Boolean);
  const main = limit - spare;
  for (const p of [...first, ...scored]) if (out.length < main) take(p);
  for (const p of scored) if (!seen.has(packOf(p.f.path))) take(p);
  for (const p of scored) take(p);
  return out.map((p) => ({ id: `${p.f.path}#L${p.from}-${p.to}`,
    sha: sha16(p.text), path: p.f.path, segment: p.f.seg, text: p.text,
    score: p.score, ev: p.ev }));
}

/** The block of passages a call carries after its packs. */
export function passageBlock(passages) {
  if (passages.length === 0) return "";
  return ["## Passages of your service's pool for this task", "",
    ...passages.flatMap((p) => [`### ${p.id} (${p.sha})`,
      noteFor(p.path) + p.text, ""]),
  ].join("\n");
}
