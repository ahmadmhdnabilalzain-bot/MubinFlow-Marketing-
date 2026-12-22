// A concept binds the build (LEDGER 4qh). The owner's go keeps the
// picture approved (its file and fingerprint); the finished page's
// capture is compared with that picture, and the final approval is
// refused until the comparison says it matches. On an owner-judged
// order the owner compares (4xe); else the creative director's seat.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cardPickOf } from './concept-set.mjs';
import { ownerJudges } from './judge-by.mjs';
import { previewOf } from './preview-flow.mjs';
import { seatModel } from './floor-run.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const VERDICTS = ['match', 'differs'];

export const fileSha = (file) => `sha256:${crypto.createHash('sha256')
  .update(fs.readFileSync(file)).digest('hex')}`;

/** What the go records of each preview the owner picks. */
export function keptFrom(doc, concepts) {
  return list(doc?.body?.previews)
    .filter((r) => concepts.includes(r.concept) && r.image)
    .map((r) => ({ concept: r.concept, image: r.image,
      sha256: fileSha(path.resolve(r.image)),
      fingerprint: doc.body.fingerprint,
      ...(r.prompt ? { prompt: r.prompt } : {}) }));
}

/** The approved pictures of an order: the picked card's, else what the
 * owner's go kept, else the previews the judge passed. */
export function approvedPictures(order) {
  const card = cardPickOf(order);
  if (card) {
    return [{ concept: card.id, image: card.pictureFile,
      sha256: card.picture }];
  }
  if (list(order.keptPreviews).length > 0) return order.keptPreviews;
  const doc = previewOf(order)?.doc;
  return keptFrom(doc, list(doc?.body?.previews)
    .filter((r) => r.outcome === 'passed').map((r) => r.concept));
}

/** Why the approved picture no longer stands on disk; [] when it does. */
function pictureFaults(p) {
  const file = path.resolve(p.image);
  return fs.existsSync(file) && fileSha(file) === p.sha256 ? []
    : [`build match: the approved picture of ${p.concept} is gone or `
      + 'changed (4qh)'];
}

/** Why `version` of the build may not be approved; [] when it may. */
export function buildMatchProblems(order, version) {
  const approved = approvedPictures(order);
  if (approved.length === 0) return [];
  const bad = approved.flatMap(pictureFaults);
  const last = list(order.buildMatch).findLast((m) =>
    m.version === version);
  if (!last) {
    return [...bad, `build match: version ${version} was not compared `
      + 'with the approved picture; run build-match (4qh)'];
  }
  if (!approved.some((p) => p.sha256 === last.picture)) {
    bad.push('build match: the compared picture is not the approved one');
  }
  if (last.verdict !== 'match') {
    bad.push(`build match: version ${version} differs from the approved `
      + `picture: ${last.note}`);
  }
  return bad;
}

const SEAT_TASK = 'The first picture is the landing page first screen '
  + 'the owner approved. The second is the finished page. Answer JSON '
  + 'only: {"verdict":"match"|"differs","note":"what differs or holds"}. '
  + 'It matches only when the layout, hero, headline, colours and type '
  + 'of the approved picture are on the page.';

/** The creative director's seat compares the two pictures. */
export async function seatVerdict(files, ask, model) {
  const r = await ask({ model, task: SEAT_TASK, step: 'review',
    files: files.map((f, i) => ({ name: `${i === 0 ? 'approved'
      : 'page'}${path.extname(f)}`, bytes: fs.readFileSync(f) })) });
  const found = /\{[\s\S]*\}/.exec(String(r.text ?? ''));
  const v = found ? JSON.parse(found[0]) : {};
  if (!VERDICTS.includes(v.verdict)) {
    throw new Error('build match: the seat gave no match or differs');
  }
  return { verdict: v.verdict, note: String(v.note ?? ''), by: r.model };
}

/** The verdict the owner gave on the command, or why it is refused. */
export function ownerVerdict(opts) {
  const by = String(opts.by ?? '').trim();
  const note = String(opts.note ?? '').trim();
  if (!by || !VERDICTS.includes(opts.verdict)) {
    throw new Error('build match: this order is judged by its owner: '
      + 'give --by <owner> --verdict match|differs');
  }
  if (opts.verdict === 'differs' && !note) {
    throw new Error('build match: a differs verdict needs --note');
  }
  return { verdict: opts.verdict, note, by };
}

/** The entry of one comparison of `capture` against the go's picture.
 * `deps.ask` is the model call (a test's fake). */
export async function compareBuild(order, capture, opts, deps = {}) {
  const approved = approvedPictures(order);
  if (approved.length === 0) {
    throw new Error('build match: the order holds no approved picture');
  }
  const version = Number(opts.version);
  if (!Number.isInteger(version) || version < 1) {
    throw new Error('build match: --version names the build version');
  }
  const picked = approved.find((p) => p.concept === opts.concept)
    ?? (approved.length === 1 ? approved[0] : null);
  if (!picked) throw new Error('build match: name the --concept built');
  const bad = pictureFaults(picked);
  if (bad.length > 0) throw new Error(bad.join('; '));
  if (!capture || !fs.existsSync(capture)) {
    throw new Error('build match: give the capture of the built page '
      + '(tools/capture.mjs, the desktop picture)');
  }
  const v = ownerJudges(order) ? ownerVerdict(opts)
    : await seatVerdict([path.resolve(picked.image), capture],
      deps.ask, deps.model ?? seatModel());
  return { version, concept: picked.concept, picture: picked.sha256,
    capture: fileSha(capture), ...v, at: new Date().toISOString() };
}
