// A returned website document is rebuilt from the repaired facts as the
// next version (W-SITE-DOCS), answering each open blocking point. The
// writer states what the new version does about each; it may say none.
import { pointWords } from './point-words.mjs';
import { changeTalk } from './contact-talks-file.mjs';
import { askedBy, askItems, asksOf, talkOf } from './site-remake.mjs';
import { seatRepaired } from './site-seat.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const CHECKER = 'cro-specialist';

/** The writer's answers to our check, whole, on the talks that asked: on
 * the order held here, which its flow writes, and on the file. */
function keepAnswers(ctx, asks, done) {
  for (const a of asks) {
    const said = done(a.id);
    const t = list(ctx.order?.contactTalks).find((x) => x.id === a.talk);
    if (t) t.answered = said;
    if (ctx.file) changeTalk(ctx.file, a.talk, (x) => ({ ...x,
      answered: said }));
  }
}
export const openBlocking = (envelope) => list(envelope.ledger)
  .filter((p) => p.state === 'open' && p.kind === 'blocking');

const RULES = 'A reviewer returned a document and it has been rebuilt. '
  + 'For each point, say in one whole sentence (aim at most 280 '
  + 'characters) what the new document now holds about it. Claim nothing '
  + 'it does not '
  + 'hold; where it does nothing, say "Not changed" and why. Answer one '
  + 'JSON object {"answers":[{"point","done"}]}.';

const faultsOf = (ids) => (a) => ids.flatMap((id) => {
  const done = String(list(a.answers).find((x) => x.point === id)?.done
    ?? '').trim();
  return done && /[.!?]$/.test(done) ? []
    : [{ field: 'answers', fault: `point ${id} needs one whole sentence` }];
});

/** What the frame of the new version records, beside its body. */
const shownOf = ({ builtFrom, openItems, handOff }) =>
  JSON.stringify({ builtFrom, openItems, handOff });

/** The document as version `before.version + 1`, with its answers. */
export async function revised(ctx, facts, before, built, notes = []) {
  const items = askItems(before);
  const asks = asksOf(before, ctx.order).map((text, i) => ({
    id: `client-${i + 1}`, ours: items[i].ours, talk: talkOf(items[i].text),
    text: `${askedBy(items[i].ours)}${text}` }));
  const open = [...openBlocking(before), ...asks];
  const document = { ...built.document, envelope: {
    ...built.document.envelope, version: before.version + 1 } };
  // our own correction: no one asked anything, so nothing is answered
  if (open.length === 0) return { document };
  const all = [...open, ...notes.filter((n) => !open.some((p) =>
    p.id === n.id))];
  const ids = all.map((p) => p.id);
  const said = await seatRepaired(ctx, { role: 'copywriter', system: RULES,
    step: `answers-${document.envelope.artifact}-v${before.version + 1}`,
    facts, task: `Points:\n${all
      // an ask carries its words; a ledger point is told by its parts
      .map((p) => `${p.id}: ${p.text ?? pointWords(p)}`)
      .join('\n')}\n[ENVELOPE]\n${shownOf(document.envelope)}\n`
      + `[END ENVELOPE]\n[NEW DOCUMENT]\n${JSON.stringify(document.body)}\n`
      + '[END NEW DOCUMENT]' }, faultsOf(ids));
  const done = (id) => said.answers.find((a) => a.point === id).done.trim();
  document.envelope.answers = openBlocking(before)
    .map((p) => ({ point: p.id, done: done(p.id) }));
  // our own check's answer is our matter, never the client's item: the
  // whole of it lies on the talk, and one line names the talk
  const answer = (a) => (a.ours
    ? { owner: CHECKER, item: a.talk
      ? `Our contact check is answered on talk ${a.talk}.`
      : `Our contact check is answered: point ${a.id}.` }
    : { owner: 'client', item: `Our answer to "${a.text}": ${done(a.id)}` });
  keepAnswers(ctx, asks.filter((a) => a.talk), done);
  document.envelope.openItems = [...asks.map(answer),
  ...list(document.envelope.openItems)];
  return { document, done: Object.fromEntries(all.map((p) =>
    [p.id, done(p.id)])) };
}
