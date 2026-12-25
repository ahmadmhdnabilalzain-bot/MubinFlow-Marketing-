// A real use of a pool page records itself (5cs). The door notes, in the
// job's folder, each page a seat opened; the flow's own order file says
// whether another seat accepted that work. Nobody types a use. It shows
// the page was opened and the work accepted, not that the page shaped it.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { madeByAgent, readOrderFile } from './hand-edit.mjs';

export const OPENED = 'pool-opened.jsonl';
export const USES = 'docs/verification/clean-pool/uses.jsonl';
export const USED_MEANS = 'used = a seat opened the page and another '
  + 'accepted that work; not that the page shaped it';

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const linesOf = (file) => (fs.existsSync(file)
  ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)
    .map((l) => JSON.parse(l))
  : []);
const append = (file, lines) => {
  if (!lines.length) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, lines.map((l) => `${JSON.stringify(l)}\n`).join(''));
};

/** For the door: `files` are the pool pages a call of `seat` carries. */
export function noteOpened(jobDir, { root, artifact, seat, files,
  now = () => new Date().toISOString() }) {
  if (!artifact || !seat) throw new Error('noteOpened: artifact and seat');
  append(path.join(jobDir, OPENED), files.map((rel) => ({ artifact, seat,
    path: rel, sha256: sha(fs.readFileSync(path.join(root, rel))),
    openedAt: now() })));
}

export const readUses = (root) => linesOf(path.join(root, USES));

/** Each approval of a flow-made work: who made, who accepted, and when
 * the accepted attempt ran. A later return of that work undoes it. */
function acceptances(order) {
  const open = new Map();
  const done = new Map();
  for (const rec of order.records ?? []) {
    if (rec.kind === 'make') {
      const real = madeByAgent(rec) && Object.keys(rec.fingerprints ?? {})
        .length > 0;
      open.set(rec.artifact, real ? rec : null);
      continue;
    }
    const made = open.get(rec.artifact);
    if (!made || !rec.verdict || rec.role === made.role) continue;
    if (rec.verdict !== 'approved') done.delete(made);
    else done.set(made, rec);
  }
  return [...done].map(([made, ok]) => ({ artifact: made.artifact,
    reviewer: ok.role, from: Date.parse(made.started),
    at: ok.finished ?? ok.at }));
}

function seats(root) {
  const org = JSON.parse(fs.readFileSync(path.join(root, 'org/org.json')));
  const ids = new Set(org.agents.map((a) => a.id));
  return (name) => {
    // only known ids are filed, so no free text (a client) gets out
    if (!ids.has(name)) throw new Error('a name that is not a seat');
    return name;
  };
}

const keyOf = (u) => [u.path, u.sha256, u.order, u.seat].join(' ');

/** Files the accepted uses of one order. `order` is its file and
 * `jobDir` the folder the door noted openings in. */
export function exportUses(root, orderFile, jobDir) {
  const order = readOrderFile(orderFile);
  const seat = seats(root);
  const job = sha(path.basename(path.resolve(jobDir))).slice(0, 12);
  const had = new Set(readUses(root).map(keyOf));
  const found = new Map();
  for (const ok of order.intake ? acceptances(order) : []) {
    for (const o of linesOf(path.join(jobDir, OPENED))) {
      const when = Date.parse(o.openedAt);
      if (o.artifact !== ok.artifact || o.seat === ok.reviewer
        || !(when >= ok.from && when <= Date.parse(ok.at))) continue;
      if (!o.path.startsWith('clean-pool/')
        || !fs.existsSync(path.join(root, o.path))
        || !/^[0-9a-f]{64}$/.test(o.sha256)) {
        throw new Error('an opened line that names no pool page');
      }
      const use = { path: o.path, sha256: o.sha256, seat: seat(o.seat),
        reviewer: seat(ok.reviewer), order: job,
        acceptedAt: new Date(ok.at).toISOString() };
      if (!had.has(keyOf(use))) found.set(keyOf(use), use);
    }
  }
  append(path.join(root, USES), [...found.values()]);
  return { added: found.size };
}

/** The rows, with `used` filled where a filed use matches their text. */
export function withUses(root, rows) {
  const by = new Map(readUses(root)
    .map((u) => [`${u.path} ${u.sha256}`, u.reviewer]));
  return rows.map((row) => {
    const looker = by.get(`${row.path} ${row.sha256}`);
    return row.used || !looker ? row
      : { ...row, used: { looker, auto: true } };
  });
}
