// Writing the month and making one piece of it (LEDGER 4wm, 4wr). The
// month writer serves the whole set, the script-first plan and the
// one-at-a-time order; `k` holds the doors of social-order-seams.mjs.
import { withoutScreens } from './social-layout-screens.mjs';
import path from 'node:path';
import { withActions } from './actions.mjs';
import { inParallel } from './parallel.mjs';
import { PARALLEL } from './social-order-form.mjs';
import { gateCopy, postingDays } from './social-order-text.mjs';
import { languagesOf } from './social-languages.mjs';
import { seedLines, winnersOf } from './social-winners.mjs';
import { peopleFrames } from './social-order-design.mjs';
import { jobDir } from './social-pictures.mjs';
import { keptAnswer } from './social-order-terms.mjs';
import { chainText } from './piece-chain.mjs';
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
    if (idea) said.push(`Piece ${i} stood on the idea ${
      JSON.stringify(idea)}: this piece has an idea of its own.`);
    for (const no of was?.campaign?.refused ?? []) said.push(
      `The client passed over this idea, never come back to it: ${no}.`);
    if (caption) said.push(`Piece ${i} of this set said: ${
      JSON.stringify(caption)}${head ? `, under the headline ${
      JSON.stringify(head)}` : ''}. Say something new, on a difference no `
      + 'earlier piece stood on where the client has another.');
  }
  return said;
}

// each piece of the set gets an idea of its own, on a difference of its
// own where the client has several: chosen one after another, each told
// what the earlier ones took
async function ideasOfSet(k, c, o, ns, comments, month) {
  const lines = [];
  const used = [];
  const taken = [];
  for (const i of ns) {
    for (let p = 1; p <= i; p++) {
      const was = k.saidBefore(c, o, `p${p}`)?.campaign;
      if (was?.idea && !taken.includes(was.idea)) taken.push(was.idea);
    }
    const line = await k.chooseIdea?.(c, o, { id: `p${i + 1}`, used,
      ...(month ? { plan: chainText({ strategy: month.strategy,
        plan: month.rows[i] }) } : {}),
      ...(comments.length ? { request: comments.join(' ') } : {}),
      ...(taken.length ? { taken: [...taken] } : {}),
      onIdea: (x) => { taken.push(x.line); used.push(x.difference); } });
    if (line) lines.push({ n: i, line });
  }
  return lines;
}

// each piece's chain down to its scenario, handed whole to the writer (5cm)
async function linksOfSet(k, c, o, ns, month, chosen, comments) {
  const out = new Map();
  for (const i of month ? ns : []) {
    out.set(i, await k.scenarioOf(c, o, month, i, [chosen.find((x) => x.n
      === i)?.line, ...comments].filter(Boolean).join(' ')));
  }
  return out;
}

// the judged piece: its chain must stand before anything is paid for
async function judgedPiece(k, c, o, i, links, w, brief, line) {
  const id = `p${i + 1}`;
  return k.chained(c, o, id, links, w, async (x) => k.designed(c, o,
    await k.vetted(c, o, gateCopy(x, languagesOf(brief))), undefined, id,
    line ?? ''));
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
  // a comment may refuse a thing for good: sorted once, filed
  for (const x of one?.comments ?? []) await k.sortOf?.(c, o, x);
  // the ideas are chosen before a word is written
  const ns = one ? [one.n] : [...Array(n).keys()];
  const whole = asked(n, at, firstDay, mix);
  const month = await k.monthPlan?.(c, o, whole.days, whole.forms);
  const chosen = await ideasOfSet(k, c, o, ns, one?.comments ?? [], month);
  const links = await linksOfSet(k, c, o, ns, month, chosen,
    one?.comments ?? []);
  const chains = [...links].map(([i, x]) => `For piece ${one ? 1 : i + 1}: ${
    chainText(x)}`);
  const lineOf = (i) => chosen.find((x) => x.n === i)?.line;
  const seeds = [...seedLines(win), ...notes, ...chains,
    ...chosen.map((x) => (one
    ? x.line : `For piece ${x.n + 1} (${days[x.n]}): ${x.line}`))];
  const ask = async () => k.door('social-write', 'copywriter', c, o,
    async () => k.agents.write(brief, days, k.platform,
      await k.catFor(c, o), seeds, forms));
  // one piece at a time, a run that stopped later keeps its words
  const ws = one ? await keptAnswer(path.join(jobDir(k.jobsRoot,
    k.jobOf(o)), 'words', `${c}-${o}-p${one.n + 1}.json`),
  { brief: withoutScreens(brief), days, forms, seeds,
    platform: k.platform }, ask) : await k.resume(c, o, 'month',
    { brief: withoutScreens(brief), days, forms, seeds,
      platform: k.platform }, ask);
  const made = await inParallel(one ? ws.slice(0, 1) : ws, PARALLEL,
    async (w0, i) => withActions({ pieceId: `p${(one?.n ?? i) + 1}` },
      async () => {
        const at0 = one?.n ?? i;
        const id = `p${at0 + 1}`;
        const w = await k.wished(c, o, await k.tagged(c, o, await k.designed(c,
          o, await k.vetted(c, o, await k.fresh(c, o,
            gateCopy(w0, languagesOf(brief)), id)), undefined, id,
          lineOf(at0) ?? '')));
        if (!month) return w;
        const done = await judgedPiece(k, c, o, at0, links.get(at0), w,
          brief, lineOf(at0));
        // the client reads the strategy with the first preview (5cm);
        // kept with the piece, so its Arabic is gated like the captions
        return at0 === 0
          ? { ...done, why: { ...month.strategy.plain } } : done;
      }));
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
