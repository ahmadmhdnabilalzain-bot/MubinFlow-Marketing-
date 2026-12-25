// The coverage record of each model's maker guide (LEDGER 5aw):
// org/guide-coverage/<model>/index.json (what the maker's own index and
// endpoint pages list, and which files are our guide) and page files
// with each piece of advice and where it stands, or why it is left out.
// owner-points.json sets the owner's points beside the maker's pages.
// org/guide-coverage/pending.json names the models not read yet.
import fs from 'node:fs';
import path from 'node:path';
import { craftFor, ROOT, sectionOf } from './craft-handover.mjs';

export { ROOT };
export const DIR = 'org/guide-coverage';
export const MAX_DAYS = 30;
const DAY = 86400000;
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const joined = (v) => Array.isArray(v) ? v.join(' ') : v;

export const allowedModels = (root = ROOT) => {
  const m = json(path.join(root, 'org', 'gen-models.json'));
  return [...m.picture, ...m.video].map((x) => ({ id: x.id,
    kind: m.video.includes(x) ? 'film' : 'picture',
    endpoints: x.functions.map((f) => f.endpoint) }));
};

export const loadPending = (root = ROOT) =>
  json(path.join(root, DIR, 'pending.json'));

/** A short address ("ms:page.md") in full. */
export const full = (u, bases) => u.replace(/^(\w+):(?!\/\/)/,
  (all, k) => bases[k] ?? all);

/** A page split over two files is as old as its oldest reading, and
 * unread when the two readings saw different text. */
function merge(had, p) {
  had.advice.push(...p.advice);
  if (p.read < had.read) had.read = p.read;
  if (p.sha256 !== had.sha256) had.sha256 = '';
}

function recordOf(dir) {
  const index = json(path.join(dir, 'index.json'));
  const pages = new Map();
  let owned = {};
  for (const f of fs.readdirSync(dir).sort()) {
    if (f === 'index.json' || !f.endsWith('.json')) continue;
    const file = json(path.join(dir, f));
    if (file.owner) owned = { points: file.points, owner: file.owner };
    for (const p of file.pages ?? []) {
      const had = pages.get(p.url);
      if (had) merge(had, p);
      else pages.set(p.url, structuredClone(p));
    }
  }
  return { ...index, ...owned, pages: [...pages.values()] };
}

export const loadRecords = (root = ROOT) => fs.readdirSync(
  path.join(root, DIR), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => recordOf(path.join(root, DIR, d.name)));

function placeFault(place, rec, root) {
  const [name, head] = joined(place).split('#');
  const file = rec.guide.find((g) => path.basename(g) === name);
  if (!file) return `"${name}" is not a file of the guide`;
  try {
    sectionOf(fs.readFileSync(path.join(root, file), 'utf8'), head, name);
  } catch (e) { return e.message; }
  return null;
}

function adviceFaults(rec, page, root) {
  if (!page.advice?.length) return [`${page.url}: no advice recorded`];
  return page.advice.flatMap((a) => {
    const say = joined(a.say ?? '').slice(0, 60);
    const at = `${page.url}: "${say}"`;
    const reason = joined(a.leftOut ?? '');
    if (!a.say || Boolean(a.in) === Boolean(reason)) {
      return [`${at}: neither a place nor a reason, or both`];
    }
    const bad = a.in && placeFault(a.in, rec, root);
    return bad ? [`${at}: ${bad}`] : [];
  });
}

function pageFaults(rec, today, root) {
  const read = new Set(rec.pages.map((p) => p.url));
  const out = rec.listed.filter((u) => !read.has(u))
    .map((u) => `${u}: in the index, not read`);
  for (const p of rec.pages) {
    const age = Math.floor((today - new Date(p.read)) / DAY);
    if (!/^[0-9a-f]{64}$/.test(p.sha256 ?? '') || Number.isNaN(age)) {
      out.push(`${p.url}: unread (no day or hash)`);
    } else if (age < -1) {
      out.push(`${p.url}: read ${p.read}, a day not yet come`);
    } else if (age > MAX_DAYS) {
      out.push(`${p.url}: read ${p.read}, older than ${MAX_DAYS} days`);
    }
    out.push(...adviceFaults(rec, p, root));
  }
  return out;
}

/** Every line of advice in our guide is marked official or reported. */
function markFaults(rec, root) {
  return rec.guide.flatMap((g) => fs.readFileSync(path.join(root, g),
    'utf8').split('\n').filter((l) => l.startsWith('- ')
    && !/^- (Official|Reported|Owner):/.test(l))
    .map((l) => `${g}: not marked official, reported or owner: ${l}`));
}

const VERDICTS = ['agree', 'differs', 'silent'];

function ownerFault(rec, point, marked) {
  const row = rec.owner.find((o) => o.point === point);
  if (!row) return 'not compared';
  if (!VERDICTS.includes(row.verdict)) return 'no verdict';
  if (!rec.pages.some((p) => p.url === row.page)) {
    return 'page not in the record';
  }
  const name = String(point).startsWith('stage3') ? 'stage 3' : point;
  const line = new RegExp(`^- Owner: ${name}:`, 'm');
  return row.verdict !== 'agree' && !line.test(marked)
    ? 'no "Owner" line' : null;
}

/** Each owner point has a verdict and a page; unless agreed, a line. */
function ownerFaults(rec, root) {
  const marked = rec.guide.map((g) => fs.readFileSync(path.join(root, g),
    'utf8')).join('\n');
  return (rec.points ?? []).flatMap((point) => {
    const bad = ownerFault(rec, point, marked);
    return bad ? [`${rec.model}: owner point ${point}: ${bad}`] : [];
  });
}

/** The whole guide reaches the writer and the judge of its model. */
function reachFaults(rec, kind, root) {
  const works = kind === 'picture'
    ? ['picture-write', 'picture-edit', 'picture-judge']
    : [`${kind}-write`, `${kind}-judge`];
  return works.flatMap((work) => {
    const { text } = craftFor({ work, model: rec.model, root });
    return rec.guide.filter((g) => !text.includes(
      fs.readFileSync(path.join(root, g), 'utf8').trim()))
      .map((g) => `${g} does not reach the ${work} call of ${rec.model}`);
  });
}

/** A record with no page or no guide file proves nothing, and each
 * endpoint of the road we call has its page listed. */
function wholeFaults(rec, endpoints) {
  const listed = rec.listed.map((u) => full(u, rec.bases));
  const out = endpoints.filter((e) => !listed.some((u) => u
    .endsWith(`/models/${e}/llms.txt`)))
    .map((e) => `${rec.model}: ${e}: endpoint page not listed`);
  if (!rec.listed.length) out.push(`${rec.model}: no page listed`);
  if (!rec.guide.length) out.push(`${rec.model}: no guide file`);
  return out;
}

/** Every fault of the records against the allowed models. */
export function faults({ root = ROOT, today = new Date(), models,
  pending, records }) {
  const out = [];
  for (const { id, kind, endpoints } of models) {
    const rec = records.find((r) => r.model === id);
    if (!rec) {
      out.push(pending[id] ? `${id}: pending (${pending[id]})`
        : `${id}: no coverage record`);
      continue;
    }
    if (pending[id]) {
      out.push(`${id}: listed as pending but has a record`);
    }
    out.push(...wholeFaults(rec, endpoints),
      ...pageFaults(rec, today, root), ...markFaults(rec, root),
      ...ownerFaults(rec, root), ...reachFaults(rec, kind, root));
  }
  // A maker the model list does not name (speech and music) is held to
  // the same: dated pages, placed advice, a guide that reaches its calls.
  for (const rec of records) {
    if (models.some((m) => m.id === rec.model)) continue;
    out.push(...wholeFaults(rec, []), ...pageFaults(rec, today, root),
      ...markFaults(rec, root), ...reachFaults(rec, 'sound', root));
  }
  return out;
}
