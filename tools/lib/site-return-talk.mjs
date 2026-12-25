// The site-return channel (org/talk-channels.json): a reviewer returned a
// website document and its writer answers each point. The reviewer's own
// look at the new version confirms: it closes the point, or its review
// agrees. Where it never looks again, one short call asks it.
import { openBlocking } from './site-revise.mjs';
import { PRODUCER } from './site-doc-frame.mjs';
import { managerOf, readerOf, sayAs, talksOf } from './site-talk.mjs';
import { settle, talkProblems } from './talks.mjs';

const CHANNEL = 'site-return';
const list = (v) => (Array.isArray(v) ? v : []);
const WAITING = ['draft', 'in-review', 'changes-requested'];
const CLOSED = ['fixed', 'withdrawn'];

/** Every point of the returned version the writer answers: the open
 * blocking points, and the notes raised on that version. */
export const returnedPoints = (envelope) => [...openBlocking(envelope),
  ...list(envelope.ledger).filter((p) => p.state === 'open'
    && p.kind === 'note' && (p.version ?? envelope.version)
    === envelope.version)];

// a talk still holds while unconfirmed, or ruled against and not acted on
const holds = (t) => talkProblems([t]).length > 0;
const mine = (t, artifact) => t.channel === CHANNEL
  && t.id.startsWith(`${artifact}:`) && holds(t);
const pointOf = (t) => t.id.slice(t.id.indexOf(':') + 1,
  t.id.lastIndexOf('@'));
const filed = (version) => `Version ${version} is built.`;
/** The last version a talk's writer answered on. */
const versionOf = (t) => Number((t.turns ?? []).map((x) =>
  /^Version (\d+) is built\.$/.exec(x.text)?.[1]).findLast(Boolean));

/** The writer's words on each point of the version now built. A talk the
 * reviewer left open is answered again, and a ruling against the point is
 * carried out by this version; a new point opens one. Gives the talks of
 * these points that still hold. */
export async function answerReturns(ctx, facts, { artifact, version,
  points, done }) {
  const talks = talksOf(ctx);
  const held = [];
  for (const p of points) {
    const had = talks.find((t) => mine(t, artifact) && pointOf(t) === p.id);
    const answer = done[p.id];
    const handed = filed(version);
    const t = await settle(talks, {
      id: had?.id ?? `${artifact}:${p.id}@v${version}`,
      channel: CHANNEL, opener: p.by, answerer: PRODUCER[artifact],
      // a ruled talk is only taken up: stating new work would open another
      ...had?.state !== 'confirmed' && { about: p.text, answer, handed },
      read: async () => null,
      again: async (_w, t) => (versionOf(t) >= version ? null
        : { event: handed, words: answer }), ...managerOf(ctx, facts),
      save: ctx.save });
    if (holds(t)) held.push(t);
  }
  return held;
}

/** What the stored document holds of the reviewer's own words on a
 * talk: the point it still keeps open. null while it has not looked,
 * 'ask' where its act left no words and it is asked for them. */
function seen(envelope, t) {
  if (envelope.version < versionOf(t)) return null;
  const p = list(envelope.ledger).find((x) => x.id === pointOf(t));
  if (p && CLOSED.includes(p.state)) return 'ask';
  const review = list(envelope.reviews).find((r) => r.by === t.asker
    && r.carried === undefined);
  if (review?.verdict === 'agree' && p?.kind === 'note') return 'ask';
  if (!WAITING.includes(envelope.status)) return 'ask';
  return review && p?.kind === 'blocking'
    ? { settled: false, words: p.text } : null;
}

const ASK = 'You returned a website document with these points. For '
  + 'each, read what the writer says was done and say whether you accept '
  + 'it.';
const ANSWER = 'A reviewer is not content with your answer on a point of a '
  + 'signed document. Say in one whole sentence what stands and why. '
  + 'Answer one JSON object {"done"}.';

/** After the reviews and the sign-off: each open talk of the document
 * takes the reviewer's own act on it. */
export async function closeReturns(ctx, facts, artifact, envelope) {
  const talks = talksOf(ctx);
  const open = () => talks.filter((t) => mine(t, artifact));
  const unseen = () => open().filter((t) => t.state === 'answered'
    && seen(envelope, t) === 'ask');
  const ask = readerOf(ctx, facts, { system: ASK, step: 'talk-returns' },
    unseen);
  for (const { id } of open()) {
    const had = talks.find((x) => x.id === id);
    const t = await settle(talks, { id, read: async (now, answer) => {
      const v = seen(envelope, now);
      return v === 'ask' ? ask(now, answer) : v;
    }, act: async () => null,
    again: async (words, now) => (WAITING.includes(envelope.status) ? null
      : { event: filed(envelope.version), words: (await sayAs(ctx, facts, {
        role: had.to, step: 'talk-answer', system: ANSWER,
        task: `Point: ${had.question}\nStill open: ${words}\nTurn ${
          now.turns.length}` },
      ['done'])).done }), ...managerOf(ctx, facts), save: ctx.save });
    // no later version of a signed document can carry the ruling out
    if (t.stands === false && !t.acted && !WAITING.includes(envelope.status)) {
      const ruled = t.turns.findLast((x) => x.kind === 'ruling').text;
      throw new Error(`site-return: ${t.id} is ruled against a signed `
        + `document and cannot be carried out here: ${ruled}`);
    }
  }
}
