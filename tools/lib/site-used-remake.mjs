// A source ruled against that make does not rewrite (LEDGER 4rd, 5dp): its
// maker is given the ruling whole and the old document, and the one who
// raised the matter checks the changed one. Where the order files the
// document it is filed as the next round, unsigned; the ruled version is
// never built on either way.
import path from 'node:path';
import { nextRound } from './hand-over-round.mjs';
import { rework } from './talk-rework.mjs';

/** The order's own files of `source`, where it was made here. */
const filesOf = (order, source) => (order.records ?? []).findLast((r) =>
  r.kind === 'make' && r.artifact === source.artifact && r.files?.length)
  ?.files;

/** The talk's `act` for `source`: `say(role, step, task)` is a seat. */
export function sourceRemake(ctx, agent, source, say) {
  const write = (task) => say(source.maker, 'used-remake', task);
  const check = (task) => say(agent, 'used-check', task);
  const files = ctx.file && filesOf(ctx.order, source);
  if (!files) {
    return rework({ record: source.text, save: ctx.save, write, check });
  }
  const c = { order: ctx.order, save: ctx.save,
    dir: path.dirname(path.resolve(ctx.file)) };
  return nextRound(c, { ...source, files },
    { record: source.text, write, check });
}

/** The talks of one hand-over on `base`, the source's version and reader. */
const on = (talks, base) => talks.filter((t) => t.id === base
  || t.id.startsWith(`${base}#`));

/** Ruled against, confirmed, and still to be met by the maker. */
export const unmade = (talks, base) => on(talks, base).find((t) =>
  t.state === 'confirmed' && t.stands === false && !t.acted);

/** True where this version has been replaced on a ruling. */
export const replaced = (talks, base) => on(talks, base).some((t) =>
  t.stands === false && t.acted);
