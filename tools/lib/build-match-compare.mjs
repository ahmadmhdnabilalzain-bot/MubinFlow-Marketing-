// One comparison of a built version with the approved picture (LEDGER
// 4qh). The command takes the capture itself from the build's own
// folder, so no other picture can stand in for the page. On an
// owner-judged order the owner compares (4xe); else the creative
// director's seat.
import { judgingObject } from './judging-object.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildOf, buildRecordOf, captureBuild, versionFaults,
} from './build-folder.mjs';
import { approvedPictures, pictureFaults } from './build-match.mjs';
import { missingWords } from './build-words.mjs';
import { ownerJudges } from './judge-by.mjs';
import { seatModel } from './floor-run.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;
const VERDICTS = ['match', 'differs'];
const SEAT_TASK = 'The first picture is the landing page first screen '
  + 'the owner approved. The second is the finished page. Answer JSON '
  + 'only: {"verdict":"match"|"differs","note":"what differs or holds"}. '
  + 'It matches only when the layout, hero, headline, colours and type '
  + 'of the approved picture are on the page. The approved picture is '
  + 'the yardstick for desktop English only: any phone or Arabic screen '
  + 'sent after it is for you to see; say in the note what you see there '
  + 'and do not let it change the verdict.';
const SENT = ['approved', 'page', 'page-phone', 'page-arabic'];

/** Each picture's bytes, read once: what is shown is what is filed. */
const read = (files) => files.map((f, i) => f && { name: `${SENT[i]}${
  path.extname(f)}`, bytes: fs.readFileSync(f) });
const printOf = (p) => p && `sha256:${crypto.createHash('sha256')
  .update(p.bytes).digest('hex')}`;

/** The creative director's seat compares the two pictures. */
export async function seatVerdict(sent, ask, model) {
  const r = await ask({ channel: 'build-compare',
    model, task: SEAT_TASK, step: 'review', files: sent.filter(Boolean) });
  const v = judgingObject(String(r.text ?? '')) ?? {};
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

function versionOf(opts) {
  const v = Number(opts.version);
  if (Number.isInteger(v) && v >= 1) return v;
  throw new Error('build match: --version names the build version');
}

function pickedOf(order, concept) {
  const all = approvedPictures(order);
  if (all.length === 0) {
    throw new Error('build match: the order holds no approved picture');
  }
  const picked = all.find((p) => p.concept === concept)
    ?? (all.length === 1 ? all[0] : null);
  if (!picked) throw new Error('build match: name the --concept built');
  const bad = pictureFaults(picked);
  if (bad.length > 0) throw new Error(bad.join('; '));
  return { all, picked };
}

/** The build's own capture, filed beside the order. */
async function captured(order, orderFile, version, deps) {
  const build = buildOf(order, orderFile);
  if (!build) throw new Error('build match: the order has no built page');
  const dir = path.dirname(path.resolve(orderFile));
  const to = path.join(dir, 'docs', 'build-match', `v${version}.png`);
  const beside = await (deps.capture ?? captureBuild)(
    path.resolve(dir, build.dir), to);
  return { build, to, phone: beside?.phone ?? null,
    arabic: beside?.arabic ?? null };
}

/** The approved headline the built page does not show. The owner comparing
 * looks for themselves. */
async function lostWords(order, orderFile, concept, read) {
  if (ownerJudges(order)) return undefined;
  try {
    return await missingWords(order, orderFile, { concept, read });
  } catch (e) {
    throw new Error('build match: cannot say whether the approved words are '
      + `on the page: ${e.message}`);
  }
}

/** Words not shown are a difference, whatever the seat calls the page. */
const withLost = (said, lost) => (!lost ? said : { ...said, verdict: 'differs',
  note: [`the approved words "${lost}" are not seen on the built page`,
    ...(said.verdict === 'differs' ? [said.note] : [])].join('; ') });

/** The entry of one comparison. `deps.ask` is the model call and
 * `deps.capture(dir, to)` the capture (a test's fakes). */
export async function compareBuild(order, orderFile, opts, deps = {}) {
  const { all, picked } = pickedOf(order, opts.concept);
  const version = versionOf(opts);
  const faults = versionFaults(order, version);
  if (faults.length > 0) throw new Error(faults.join('; '));
  const { build, to, phone, arabic } = await captured(order, orderFile,
    version, deps);
  const approved = path.resolve(ROOT, picked.image);
  const sent = read([approved, to, phone, arabic]);
  const [, shot, seenPhone, seenArabic] = sent.map(printOf);
  if (all.some((p) => p.sha256 === shot)) {
    throw new Error('build match: the capture is the approved picture '
      + 'itself, not the built page');
  }
  // read first: a page that cannot be read costs no seat
  const lost = await lostWords(order, orderFile, picked.concept, deps.seen);
  let said;
  try {
    said = ownerJudges(order) ? ownerVerdict(opts)
      : await seatVerdict(sent, deps.ask, deps.model ?? seatModel());
  } catch (e) {
    throw new Error(`${e.message}. Compare ${approved} with ${[to, phone,
      arabic].filter(Boolean).join(', ')}`, { cause: e });
  }
  return { version, concept: picked.concept, picture: picked.sha256,
    capture: shot, build, record: buildRecordOf(order).stamp,
    seen: { phone: seenPhone, arabic: seenArabic },
    ...withLost(said, lost), at: new Date().toISOString() };
}
