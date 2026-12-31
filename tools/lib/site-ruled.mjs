// A ruling against a website document (LEDGER 4rd): its writer is asked
// with the ruling's words, a new version is filed, and the one who raised
// the matter confirms it before the talk closes. Until then that version,
// and any later one, is held for every user of it (`against`).
import { isSilence } from './seat-silence.mjs';
import { gateOnce } from './site-gate-lines.mjs';
import { returnedCopy } from './site-copy-return.mjs';
import { seatRepaired } from './site-seat.mjs';
import { say } from './site-used.mjs';
import { askerCheck } from './talk-seat.mjs';
import { orderText } from './ruled-order.mjs';
import { laid } from './really-changed.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { settle, unsettled } from './talks.mjs';
import { PRODUCER } from './site-doc-frame.mjs';

const ARABIC = /[\u0600-\u06FF]/;
const list = (v) => (Array.isArray(v) ? v : []);

/** The talks on `artifact` ruled against and not yet acted on. */
export const ruledOn = (order, artifact) => list(order.talks).filter((t) =>
  (t.id.startsWith(`hand-over/${artifact}@`)
    || t.id.startsWith(`${artifact}:`))
  && t.state === 'confirmed' && t.stands === false && !t.acted);

/** What the writer is to do: each ruling, and what its asker last said
 * was still missing. */
const wordsOf = (due) => due.map((t) => [
  orderText(t),
  t.turns.findLast((x) => x.kind === 'again' && x.by === t.asker
    && t.turns.indexOf(x) > t.turns.findIndex((y) => y.kind === 'ruling'))
    ?.text].filter(Boolean).join('\nStill missing: ')).join('\n');

const WRITE = 'A manager ruled that your document cannot stay as it is. '
  + 'Change the body so that it does what the ruling says, and nothing '
  + 'else. Answer one JSON object {"body"}: the whole body, the same keys.';

/** The version the ruling was made on, where the talk names it. */
const ruledVersion = (t) => Number(/@v?(\d+)/.exec(t.id)?.[1] ?? 0);

/** How often the one who asked has answered new work since the ruling. */
const answered = (t) => t.turns
  .slice(t.turns.findLastIndex((x) => x.kind === 'ruling') + 1)
  .filter((x) => x.by === t.asker && (x.kind === 'again' || x.refusal))
  .length;

/** True where `version` was filed on the ruling and has had no answer yet,
 * as a run that died leaves it: it is judged next, not written again. */
export const unjudged = (due, version) => due.length > 0
  && due.every((t) => ruledVersion(t) > 0
    && version - ruledVersion(t) > answered(t));

const keysOf = (o) => Object.keys(o ?? {}).sort().join();

/** Changed Arabic passes the Arabic gate like any other line. A step per
 * document: a held line of one is never cleared by another's pass. */
export async function gated(ctx, artifact, was, body) {
  const before = JSON.stringify(was);
  const fresh = [];
  JSON.stringify(body, (_k, v) => {
    if (typeof v === 'string' && ARABIC.test(v)
      && !before.includes(JSON.stringify(v))) fresh.push(v);
    return v;
  });
  if (fresh.length === 0) return body;
  const out = await gateOnce({ ...ctx, confirmChanges: true },
    `arabic-ruled-${artifact}`,
    fresh.map((ar, i) => ({ id: `r${i}`, ar })));
  const by = new Map(out.map((l) => [fresh[Number(l.id.slice(1))], l.ar]));
  return JSON.parse(JSON.stringify(body), (_k, v) => by.get(v) ?? v);
}

/** The filed document with the ruling done, by its writer. The website
 * copy takes the road a returned copy takes, the ruling its one point. */
export async function rewritten({ ctx, facts, order, record, words }) {
  const { artifact, version } = record.envelope;
  if (artifact === 'website-copy') {
    const point = { id: 'ruled', by: 'manager', kind: 'blocking',
      state: 'open', wrong: words };
    const built = await returnedCopy(order, facts, { body: record.body,
      envelope: { ...record.envelope, ledger: [point] } }, ctx);
    return built.document.body;
  }
  const said = await seatRepaired(ctx, { role: PRODUCER[artifact],
    step: `ruled-${artifact}-v${version}`, system: WRITE, facts,
    task: `The ruling: ${words}\n[DOCUMENT]\n${
      JSON.stringify(record.body)}\n[END DOCUMENT]` },
  (a) => (keysOf(a.body) === keysOf(record.body) ? []
    : [{ field: 'body', fault: 'the body must keep the same keys' }]));
  return gated(ctx, artifact, record.body, said.body);
}

/** Runs `make(words)` for the rulings `due` on a document. Each talk
 * closes only where a new body was filed and its asker says yes; two
 * tries over all runs, then it holds. `left` are the talks still held. */
export async function remade({ ctx, due, read, make }) {
  const filed = (await read()).envelope.version;
  const before = (await read(unjudged(due, filed)
    ? ruledVersion(due[0]) : undefined)).body;
  const words = wordsOf(due);
  let made;
  let now;
  const left = [];
  let why;
  for (const { id, asker } of due) {
    let accepted;
    // a try that fails leaves the talk held, never a loose error
    const talk = await settle(ctx.order.talks, { id, save: ctx.save,
      // waiting for the next make files no row
      nextRun: true,
      act: onNewWork(() => accepted ?? before, async (_order, t) => {
        made ??= await make(words);
        now = (await read()).body;
        if (laid(now) === laid(before)) return undefined;
        const ask = (task) => say(ctx, asker, 'used-check', task);
        if (await askerCheck(t, ask, now, ctx.save)) accepted = now;
        return undefined;
      }) }).catch((e) => {
      if (isSilence(e)) throw e;
      why ??= e.message;
      return ctx.order.talks.find((t) => t.id === id);
    });
    if (unsettled(talk)) left.push(talk);
  }
  return { made, left, why };
}
