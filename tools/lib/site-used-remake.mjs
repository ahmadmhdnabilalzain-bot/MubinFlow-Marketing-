// A source ruled against that make does not rewrite (LEDGER 4rd, 5dp): its
// maker is given the ruling whole and the old document, and the one who
// raised the matter checks the changed one. It is filed where it is read
// from, the order's files and the store, and the ruled version is never
// built on by any reader. The hand-over road is the same (nextRound).
import fs from 'node:fs';
import path from 'node:path';
import { askerSigns, fileRound, nextRound } from './hand-over-round.mjs';
import { latest, rework } from './talk-rework.mjs';

/** The order's own files of `source`, where it was made here. */
const filesOf = (order, source) => (order.records ?? []).findLast((r) =>
  r.kind === 'make' && r.artifact === source.artifact && !r.reworked
  && r.files?.length)?.files;

const atDir = (ctx) => path.dirname(path.resolve(ctx.file));

/** The order's files of the source as the maker reads them. */
const textOf = (ctx, files) => files.map((f) => `--- ${f} ---\n${
  fs.readFileSync(fs.existsSync(path.resolve(f)) ? path.resolve(f)
    : path.resolve(atDir(ctx), f), 'utf8')}`).join('\n');

const roundOf = (ctx, source, files) => ({
  c: { order: ctx.order, save: ctx.save, dir: atDir(ctx) },
  h: { ...source, files }, record: textOf(ctx, files) });

const keys = (text) => {
  try {
    const o = JSON.parse(/\{[\s\S]*\}/.exec(text)?.[0] ?? 'null');
    return Object.keys(o ?? {}).sort().join();
  } catch { return ''; }
};

/** The talk's `act` for `source`: `say(role, step, task)` is a seat. */
export function sourceRemake(ctx, agent, source, say) {
  const write = (task) => say(source.maker, 'used-remake', task);
  const check = (task) => say(agent, 'used-check', task);
  const files = ctx.file && filesOf(ctx.order, source);
  if (files) {
    const { c, h, record } = roundOf(ctx, source, files);
    return nextRound(c, h, { record, write, check });
  }
  // a stored document keeps its shape: the whole body, the same keys
  return rework({ record: source.text, save: ctx.save, check,
    write: async (task) => {
      const got = String(await write(`${task}\n\nAnswer one JSON object, `
        + 'the whole body with the same keys.') ?? '');
      return keys(got) === keys(source.text) ? got : '';
    } });
}

/** Files what a ruled and acted talk made, where the source is read from;
 * a run that died before it files it here. Returns whether the asker's
 * yes signed it. */
export async function fileSource(ctx, agent, source, talk) {
  const files = ctx.file && filesOf(ctx.order, source);
  if (files) {
    const { c, h, record } = roundOf(ctx, source, files);
    await fileRound(c, h, talk, { record, by: agent });
  }
  if (source.keep) await source.keep(latest(talk, source.text));
  return askerSigns(source.artifact);
}

/** The talks of one hand-over on `base`; a `base` ending in `>` is every
 * reader's. */
const on = (talks, base) => talks.filter((t) => t.id === base
  || t.id.startsWith(base.endsWith('>') ? base : `${base}#`));

/** Ruled against, confirmed, and still to be met by the maker. */
export const unmade = (talks, base) => on(talks, base).find((t) =>
  t.state === 'confirmed' && t.stands === false && !t.acted);

/** The talk whose ruling replaced this version, for any reader. */
export const replaced = (talks, at) => on(talks, `hand-over/${at}>`)
  .find((t) => t.stands === false && t.acted);
