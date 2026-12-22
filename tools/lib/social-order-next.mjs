// Writing the month and making one piece of it (LEDGER 4wm, 4wr). The
// month writer serves the whole set, the script-first plan and the
// one-at-a-time order; `k` holds the doors of social-order-seams.mjs.
import { withoutScreens } from './social-layout-screens.mjs';
import path from 'node:path';
import { inParallel } from './parallel.mjs';
import { PARALLEL } from './social-order-form.mjs';
import { gateCopy, postingDays } from './social-order-text.mjs';
import { languagesOf } from './social-languages.mjs';
import { seedLines, winnersOf } from './social-winners.mjs';
import { peopleFrames } from './social-order-design.mjs';
import { jobDir } from './social-pictures.mjs';
import { keptAnswer } from './social-order-terms.mjs';
import { formWords, mixOf, slotsOf } from
  '../../packages/worker-service/src/social-calendar.ts';

const noteLine = (c) => `The owner said of an earlier piece: ${
  JSON.stringify(c)}. Apply it.`;

/** The days and forms asked of the writer: the month's, or the one
 * of piece `one.n`. */
function asked(n, at, firstDay, mix, one) {
  const plan = firstDay ? slotsOf(firstDay, mixOf(n, mix), n) : null;
  const days = plan ? plan.map((x) => x.day) : postingDays(at, n);
  const forms = plan?.map((x) => formWords(x.form));
  if (!one) return { days, forms };
  return { days: [days[one.n]], forms: forms && [forms[one.n]] };
}

// the set holds one idea: each later piece is told what was said before
function earlierLines(k, c, o, n) {
  const said = [];
  for (let i = 1; i <= n; i++) {
    const was = k.saidBefore(c, o, `p${i}`);
    const caption = was?.caption?.en ?? was?.caption?.ar;
    const head = (was?.design?.copy?.en
      ?? was?.design?.copy?.ar)?.headline;
    const idea = was?.campaign?.idea;
    if (idea) said.push(`The campaign idea, already chosen: ${
      JSON.stringify(idea)}. Every piece carries it.`);
    for (const no of was?.campaign?.refused ?? []) said.push(
      `The client passed over this idea, never come back to it: ${no}.`);
    if (caption) said.push(`Piece ${i} of this set said: ${
      JSON.stringify(caption)}${head ? `, under the headline ${
      JSON.stringify(head)}` : ''}. Keep its one idea, from a new angle, on `
      + 'a difference no earlier piece stood on.');
  }
  return said;
}

/** The month (or one piece of it) written and vetted, before anything
 * is made. `one` = { n, comments }. */
export const monthWriter = (k) => async (c, o, n, at, firstDay, mix,
  one) => {
  // the winners step: what the client's earlier posts earned
  // seeds the writer's brief (traits only)
  const win = await winnersOf(await k.performanceOf?.(c, o),
    { metric: k.metric });
  if (win) await k.keep(c, o, 'winners', win);
  // results read for earlier posts join the client's record
  k.mem.results(c, await k.performanceOf?.(c, o), at.slice(0, 7));
  const { days, forms } = asked(n, at, firstDay, mix, one);
  const notes = [...(one ? earlierLines(k, c, o, one.n) : []),
    ...(one?.comments ?? []).map(noteLine)];
  const brief = await k.briefOf(c, o);
  // the set carries one idea: it is chosen before the first piece
  const chosen = notes.some((x) => x.startsWith('The campaign idea'))
    ? '' : await k.chooseIdea?.(c, o, { id: `p${(one?.n ?? 0) + 1}`,
      passed: one?.comments?.join(' ') });
  const seeds = [...seedLines(win), ...notes, ...(chosen ? [chosen] : [])];
  const ask = async () => k.door('social-write', 'copywriter', c, o,
    async () => k.agents.write(brief, days, k.platform,
      await k.catFor(c, o), seeds, forms));
  // one piece at a time, a run that stopped later keeps its words
  const ws = one ? await keptAnswer(path.join(jobDir(k.jobsRoot,
    k.jobOf(o)), 'words', `${c}-${o}-p${one.n + 1}.json`),
  { brief: withoutScreens(brief), days, forms, seeds,
    platform: k.platform }, ask) : await ask();
  const made = await inParallel(one ? ws.slice(0, 1) : ws, PARALLEL,
    async (w0, i) => k.wished(c, o, await k.tagged(c, o, await k.designed(c, o,
      await k.vetted(c, o, await k.fresh(c, o,
        gateCopy(w0, languagesOf(brief)), `p${(one?.n ?? i) + 1}`)),
      undefined, `p${(one?.n ?? i) + 1}`, chosen))));
  const b = await k.briefOf(c, o);
  // one invented character across the posts that show a person
  // (one piece alone makes its own, from the same invented person)
  const people = one ? {} : await peopleFrames({ ws: made, business: b.business,
    order: o, job: k.jobOf(o), dir: jobDir(k.jobsRoot, k.jobOf(o)),
    door: k.peopleDoor });
  return { made, people, win };
};

/** Why a made piece is not what its kind names, or ''. */
export function kindFault(p) {
  if (p.kind !== 'carousel' || p.files.length > 2) return '';
  const why = p.design?.skipped?.join('; ') ?? 'no design.slides';
  return `the carousel was not made as slides: ${why}`;
}

/** The senior review, a repair and a change of a piece are its making
 * too: the owner's lift for that piece reaches what they make anew. */
export const ofItsPiece = (seams, forPiece) => ({ ...seams,
  ...Object.fromEntries(['senior', 'repair', 'revise', 'draft',
    'direct'].map((k) => [k,
    (c, o, p, ...rest) => forPiece(o, p.id,
      () => seams[k](c, o, p, ...rest))])) });

/** Piece `n` (from 0) of the month, alone, fed by the comments. */
export const nextSeam = (writeMonth, whole, forPiece) => ({
  async makeNext(c, o, n, at, comments, month) {
    if (!(Number.isInteger(n) && n >= 0 && n < month.count)) {
      return { ok: false, message: `${n}: not a piece of the month` };
    }
    try {
      const piece = await forPiece(o, `p${n + 1}`, async () => {
        const { made, people } = await writeMonth(c, o, month.count, at,
          month.firstDay, month.mix, { n, comments });
        return whole(c, o, made[0], `p${n + 1}`, people[0]);
      });
      const why = kindFault(piece);
      return why ? { ok: false, message: why } : { ok: true, piece };
    } catch (e) { return { ok: false, message: String(e.message) }; }
  },
});
