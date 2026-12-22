// A returned website document is rebuilt from the repaired facts as the
// next version (W-SITE-DOCS), answering each open blocking point. The
// writer states what the new version does about each; it may say none.
import { seatRepaired } from './site-seat.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const openBlocking = (envelope) => list(envelope.ledger)
  .filter((p) => p.state === 'open' && p.kind === 'blocking');

const RULES = 'A reviewer returned a document and it has been rebuilt. '
  + 'For each point, say in one whole sentence of at most 280 characters '
  + 'what the new document now holds about it. Claim nothing it does not '
  + 'hold; where it does nothing, say "Not changed" and why. Answer one '
  + 'JSON object {"answers":[{"point","done"}]}.';

const faultsOf = (ids) => (a) => ids.flatMap((id) => {
  const done = String(list(a.answers).find((x) => x.point === id)?.done
    ?? '').trim();
  return done && done.length <= 300 && /[.!?]$/.test(done) ? []
    : [{ field: 'answers', fault: `point ${id} needs one whole sentence `
      + 'of at most 300 characters' }];
});

/** What the frame of the new version records, beside its body. */
const shownOf = ({ builtFrom, openItems, handOff }) =>
  JSON.stringify({ builtFrom, openItems, handOff });

/** The document as version `before.version + 1`, with its answers. */
export async function revised(ctx, facts, before, built) {
  const open = openBlocking(before);
  const document = { ...built.document, envelope: {
    ...built.document.envelope, version: before.version + 1 } };
  const ids = open.map((p) => p.id);
  const said = await seatRepaired(ctx, { role: 'copywriter', system: RULES,
    step: `answers-${document.envelope.artifact}-v${before.version + 1}`,
    facts, task: `Points:\n${open.map((p) => `${p.id}: ${p.text}`)
      .join('\n')}\n[ENVELOPE]\n${shownOf(document.envelope)}\n`
      + `[END ENVELOPE]\n[NEW DOCUMENT]\n${JSON.stringify(document.body)}\n`
      + '[END NEW DOCUMENT]' }, faultsOf(ids));
  document.envelope.answers = ids.map((point) => ({ point, done:
    said.answers.find((a) => a.point === point).done.trim() }));
  return { document };
}
