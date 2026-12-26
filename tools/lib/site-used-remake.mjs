// A source ruled against that make does not rewrite (LEDGER 4rd, 5dp): its
// maker is given the ruling whole and the old document, and the one who
// raised the matter checks the changed one. It is filed where it is read
// from, the order's files and the store, and the ruled version is never
// built on by any reader. The hand-over road is the same (nextRound).
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { askerSigns, fileRound, nextRound } from './hand-over-round.mjs';
import { askerSignOff } from './visual-flow-records.mjs';
import { latest, rework } from './talk-rework.mjs';
import { dueAfter } from './talk-due.mjs';
import { LATER } from './talks.mjs';

/** The order's own files of `source`, where it was made here. */
const filesOf = (order, source) => (order.records ?? []).findLast((r) =>
  r.kind === 'make' && r.artifact === source.artifact && !r.reworked
  && r.files?.length)?.files;

const atDir = (ctx) => path.dirname(path.resolve(ctx.file));

const onDisk = (ctx, f) => (fs.existsSync(path.resolve(f))
  ? path.resolve(f) : path.resolve(atDir(ctx), f));

/** The order's files of the source as the maker reads them. */
const textOf = (ctx, files) => files.map((f) => `--- ${f} ---\n${
  fs.readFileSync(onDisk(ctx, f), 'utf8')}`).join('\n');

const roundOf = (ctx, source, files) => ({
  c: { order: ctx.order, save: ctx.save, dir: atDir(ctx) },
  h: { ...source, files }, record: textOf(ctx, files) });

const FENCE = /^```[a-z]*\s*|\s*```$/gi;

/** `text` where it is one JSON object and nothing else, else undefined. */
function whole(text) {
  try {
    const v = JSON.parse(String(text).trim().replace(FENCE, '').trim());
    return v && typeof v === 'object' && !Array.isArray(v) ? v : undefined;
  } catch { return undefined; }
}

const keys = (o) => Object.keys(o).sort().join();

/** `got` in the form `old` has, or '' where it cannot be read so: a JSON
 * document keeps its keys, words stay words. Both roads use this one. */
export function inForm(old, got) {
  const was = whole(old);
  if (!was) {
    return whole(got) === undefined && /[\p{L}\p{N}]/u.test(got) ? got : '';
  }
  const now = whole(got);
  return now && keys(now) === keys(was) ? JSON.stringify(now) : '';
}

const HEAD = /^--- (.+) ---$/m;

/** The maker's answer on the order's `files`, each in its own form. */
function filesInForm(ctx, files, got) {
  const read = (f) => fs.readFileSync(onDisk(ctx, f), 'utf8');
  if (files.length === 1) {
    return inForm(read(files[0]), got.replace(new RegExp(HEAD, 'm'), ''));
  }
  const parts = got.split(new RegExp(HEAD, 'gm'));
  const texts = files.map((f, i) => (parts[2 * i + 1] === f
    ? inForm(read(f), parts[2 * i + 2].trim()) : ''));
  return texts.every(Boolean) ? files.map((f, i) =>
    `--- ${f} ---\n${texts[i]}`).join('\n') : '';
}

/** The talk's `act` for `source`: `say(role, step, task)` is a seat. A
 * stored source is remade from its stored body, else from the order's
 * files. A maker that throws gave no answer. */
export function sourceRemake(ctx, agent, source, say) {
  const files = !source.keep && ctx.file && filesOf(ctx.order, source);
  const old = source.body ? JSON.stringify(source.body) : source.text;
  const form = files ? (got) => filesInForm(ctx, files, got)
    : (got) => inForm(old, got);
  // A throw, a silence, an outage is no try, ever: it waits on the one
  // clock with no end. Only work handed back counts. The paid text waits
  // on the order until it has been read.
  let id;
  let out;
  const box = () => ((ctx.order.outages ??= {})[id] ??= { n: 0 });
  // the clock's times are counted from the first failure
  const down = () => {
    const { n, first = new Date().toISOString() } = box();
    Object.assign(box(), { n: n + 1, first });
    out = true;
  };
  const early = () => {
    const { first, n } = box();
    return Boolean(first) && (Date.now() - Date.parse(first)) / 60_000
      < dueAfter(n - 1);
  };
  const asks = async (call) => {
    let got = '';
    try {
      got = String(await call() ?? '');
    } catch { /* an outage, waited for below */ }
    if (got.trim()) Object.assign(box(), { n: 0, first: undefined });
    else down();
    return got;
  };
  const write = async (task) => {
    if (box().made) return box().made;
    if (early()) {
      out = true;
      return '';
    }
    const asked = source.body ? `${task}\n\nAnswer one JSON object, the `
      + 'whole body with the same keys, and nothing else.' : task;
    const made = form(await asks(() => say(source.maker, 'used-remake',
      asked)));
    if (made) {
      box().made = made;
      await ctx.save();
    }
    return made;
  };
  const check = async (task) => {
    let got = '';
    if (early()) out = true;
    else got = await asks(() => say(agent, 'used-check', task));
    if (out) throw new Error('the checker is out of reach');
    return got;
  };
  const made = () => {
    if (!files) {
      return rework({ record: source.text, save: ctx.save, check, write });
    }
    const { c, h, record } = roundOf(ctx, source, files);
    return nextRound(c, h, { record, write, check });
  };
  const act = made();
  return Object.assign(async (order, t) => {
    id = t.id;
    out = false;
    const got = await act(order, t);
    // the try is not on file: the talk stands as it was
    if (out) {
      await ctx.save();
      return LATER;
    }
    delete ctx.order.outages?.[id];
    return got;
  }, { counted: act.counted, free: act.free });
}

/** A stored source the order also files: the next round of it is one file
 * holding what the store holds, once, so both name one current version. */
async function fileCopy(ctx, agent, source, talk, file, body) {
  const was = whole(fs.readFileSync(onDisk(ctx, file), 'utf8'));
  const done = (ctx.order.records ?? []).some((r) => r.kind === 'make'
    && r.reworked === talk.id);
  if (done) return;
  const round = source.version + 1;
  const name = file.replace(/(\.[^./\\]*)?$/, `.r${round}.json`);
  const next = was?.body ? { ...was,
    envelope: { ...was.envelope, version: round }, body } : body;
  writeAtomic(path.resolve(path.dirname(onDisk(ctx, file)),
    path.basename(name)), `${JSON.stringify(next)}\n`);
  const made = { kind: 'make', artifact: source.artifact, role: source.maker,
    round, files: [name], reworked: talk.id };
  ctx.order.records.push(made);
  if (askerSigns(source.artifact)) {
    ctx.order.records.push(askerSignOff(made, agent));
  }
  await ctx.save();
}

/** Files what a ruled and acted talk made, where the source is read from;
 * a run that died before it files it here. Returns whether the asker's
 * yes signed it. */
export async function fileSource(ctx, agent, source, talk) {
  const files = ctx.file && filesOf(ctx.order, source);
  if (!source.keep) {
    if (files) {
      const { c, h, record } = roundOf(ctx, source, files);
      await fileRound(c, h, talk, { record, by: agent });
    }
    return askerSigns(source.artifact);
  }
  const body = whole(latest(talk, source.text));
  if (body) {
    await source.keep(body);
    if (files) {
      await fileCopy(ctx, agent, source, talk, files[0], body);
    }
  }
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
