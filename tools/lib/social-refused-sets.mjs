// A set its owner refused is never used again. Its filed answers and
// pieces are moved aside (nothing is deleted), so no retry takes them up,
// and what it said is written down for the client, so no order, under any
// id, may bring the same words or ideas back, lightly changed or not. A
// call that is making pieces while the set is refused ends as refused.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { motionWords, takes } from './social-script-words.mjs';

const listOf = (base, c) => path.join(base, 'pieces', c,
  'refused-words.json');
const ideasOf = (base, c) => path.join(base, 'pieces', c,
  'refused-ideas.json');
const markOf = (base, c, o) => path.join(base, 'pieces', c,
  `${o}.refusals`);

const bare = (t) => String(t).replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const strings = (xs) => xs.filter((x) => typeof x === 'string'
  && x.trim()).map(bare);

/** What a piece says: its idea, captions, every word set on its frames,
 * and a video's voice lines and on-screen words. A kicker or call to
 * action of one or two words is stock ("Order now") and is not kept. */
function linesOf(w) {
  const frames = [w.design?.copy, ...w.design?.slides ?? []]
    .flatMap((f) => Object.values(f ?? {}));
  const shots = w.film ? takes(w.film) : [];
  const stock = strings(frames.flatMap((f) => [f?.kicker, f?.cta]))
    .filter((x) => x.split(' ').length > 2);
  return [...strings([w.campaign?.idea,
    ...Object.values(w.caption ?? {}),
    ...frames.flatMap((f) => [f?.headline, f?.body]),
    ...shots.flatMap((s) => [s.line, s.text]),
    ...(w.motion ? motionWords(w.motion) : [])]), ...stock]
    .filter((x) => x && x !== 'none');
}

// the same line, or nearly all of its words
const like = (a, b) => {
  if (a === b) return true;
  const x = new Set(a.split(' ')), y = new Set(b.split(' '));
  if (x.size < 4 || y.size < 4) return false;
  const shared = [...x].filter((t) => y.has(t)).length;
  return shared / Math.max(x.size, y.size) >= 0.7;
};

const read = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
};

/** The words of `w` that stand in a refused set of this client. */
export function refusedWords(base, client, w) {
  const no = read(listOf(base, client));
  return linesOf(w).filter((x) => no.some((n) => like(x, n)));
}

/** The ideas the client refused: what the idea step must not make. */
export const refusedIdeaLines = (base, client) =>
  read(ideasOf(base, client));

const aside = (dir) => {
  if (!fs.existsSync(dir)) return;
  let n = 1;
  while (fs.existsSync(`${dir}.refused-${n}`)) n += 1;
  fs.renameSync(dir, `${dir}.refused-${n}`);
};

const asideAll = (base, client, order, jobFolder) => {
  aside(path.join(base, 'pieces', client, order));
  aside(path.join(jobFolder, 'words'));
};

const refusals = (w) => read(markOf(w.base, w.client, w.order)).length;
const watch = new AsyncLocalStorage();
const REFUSED = 'this set was refused while it was made';

/** Throws when the set being made was refused since the work began:
 * asked before anything more is paid for or kept. */
export function stillWanted() {
  const w = watch.getStore();
  if (w && refusals(w) !== w.before) throw new Error(REFUSED);
}

/** Runs one call of an order's work; what it wrote after a refusal is
 * moved aside too. */
export function unlessRefused(of, work) {
  const w = { ...of, before: refusals(of) };
  return watch.run(w, async () => {
    try {
      const got = await work();
      // a plan that already says it failed keeps its own message
      if (got?.ok !== false) stillWanted();
      return got;
    } finally {
      if (refusals(w) !== w.before) {
        asideAll(w.base, w.client, w.order, w.jobFolder);
      }
    }
  });
}

/** Retires the set of order `o`: `jobFolder` is the order's job folder,
 * where its paid answers are filed. */
export function refuseSet({ base, client, order, jobFolder }) {
  const dir = path.join(base, 'pieces', client, order);
  const pieces = fs.existsSync(dir) ? fs.readdirSync(dir)
    .filter((f) => /^p\d+(\.held)?\.json$/.test(f))
    .map((f) => read(path.join(dir, f))).map((x) => x.w ?? x) : [];
  const add = (file, more) => fs.writeFileSync(file,
    JSON.stringify([...new Set([...read(file), ...more])]));
  fs.mkdirSync(path.dirname(listOf(base, client)), { recursive: true });
  add(listOf(base, client), pieces.flatMap(linesOf));
  add(ideasOf(base, client), pieces.map((w) => w.campaign?.idea)
    .filter(Boolean));
  const mark = markOf(base, client, order);
  fs.writeFileSync(mark, JSON.stringify([...read(mark), Date.now()]));
  asideAll(base, client, order, jobFolder);
}
