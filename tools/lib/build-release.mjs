// The account manager's release of a build the manager ruled against
// (org/talk-channels.json, build-compare), and the builds it buys. Only the
// release tool's own turn on the talk is a release: a row that goes because
// a late yes closed its talk is none. A ruling is built on in one round of
// its own, past the repairs (two repairs, then the ruled ones):
// one build once both have confirmed it, and a second only where the ruler,
// having seen the first, says no in its own words. `kind` is the
// comparison: build-match or bar-compare.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { MAKER, owedRuling, owedTalk, stillNo } from './build-talk.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { openRows } from './held-rows.mjs';
import { markOf } from './really-changed.mjs';
import { dueAfter } from './talk-due.mjs';

const rowsOf = (ctx, kind) => openRows(ctx.file, ctx.jobNumber)
  .filter((r) => r.matter.startsWith(`${kind}/${MAKER}/`));

/** The releases the release tool has written on the talk `id`. */
const releasesOn = (order, id) => (order.talks ?? []).find((t) =>
  t.id === id)?.turns.filter((x) => x.released).length ?? 0;

/** Keeps on the order the builder's row its hold filed, with the releases
 * its talk had then. */
export function rowFiled(ctx, kind) {
  const row = rowsOf(ctx, kind)[0];
  const order = readOrder(ctx.file);
  if (!row || order.releaseRows?.[kind]?.matter === row.matter) return;
  writeOrder(ctx.file, { ...order, releaseRows: { ...order.releaseRows,
    [kind]: { matter: row.matter,
      releases: releasesOn(order, row.matter) } } });
}

/** True once for each release that sends the build back to the builder. */
export function released(ctx, kind) {
  const order = readOrder(ctx.file);
  const held = order.releaseRows?.[kind];
  if (!ctx.maker || !held || rowsOf(ctx, kind).length
    || releasesOn(order, held.matter) <= held.releases
    || !owedRuling(order, kind)) return false;
  const { [kind]: _gone, ...rows } = order.releaseRows;
  writeOrder(ctx.file, { ...order, releaseRows: rows });
  return true;
}

/** The mark of the built folder by the one rule for "really changed"
 * (really-changed.mjs): text laid out otherwise is the same build. */
export function shownNow(ctx) {
  const order = readOrder(ctx.file);
  const rel = buildRecordOf(order)?.rec.buildDir;
  const dir = rel && path.resolve(path.dirname(ctx.file), rel);
  if (!dir || !fs.existsSync(dir)) return buildOf(order, ctx.file)?.sha256;
  return markOf(fs.readdirSync(dir, { recursive: true }).map(String).sort()
    .filter((f) => fs.statSync(path.join(dir, f)).isFile())
    .map((f) => {
      const bytes = fs.readFileSync(path.join(dir, f));
      return [f, /\.(html?|css|m?js|json|svg|txt)$/i.test(f)
        ? bytes.toString('utf8')
        : createHash('sha256').update(bytes).digest('hex')];
    }));
}

export const roundOf = (ctx, kind) =>
  readOrder(ctx.file).releasedRounds?.[kind];

/** True where the round a release opened runs: its ruler alone talks of
 * it until it ends. */
export const releasedRound = (ctx, kind) =>
  Boolean(roundOf(ctx, kind)?.released);

/** True while a round runs: a released one, or one on an ordinary ruling
 * for as long as that ruling's talk is still owed. */
export const roundOpen = (ctx, kind) => {
  const round = roundOf(ctx, kind);
  return Boolean(round) && (Boolean(round.released)
    || round.on === owedTalk(readOrder(ctx.file), kind)?.id);
};

export function keepRound(ctx, kind, round) {
  const order = readOrder(ctx.file);
  if (!round && !order.releasedRounds?.[kind]) return;
  const { [kind]: _was, ...rest } = order.releasedRounds ?? {};
  writeOrder(ctx.file, { ...order, releasedRounds:
    round ? { ...rest, [kind]: round } : rest });
}

/** True where the round's build shows a visitor nothing new. */
export const unchanged = (ctx, kind) => {
  const round = roundOf(ctx, kind);
  return Boolean(round?.built) && round.seen === shownNow(ctx);
};

/** Asks of the ruler that threw before the order is held. */
const ASKS = 3;

/** The ruler's word on the round's build: { no } ('' for a yes or for
 * silence), or { wait } where the call did not come through. Such an ask is
 * counted and the next waits as the one clock does; after the third the
 * order is held, the Account Manager is told, and it is still asked. */
async function seenBy(ctx, kind, note) {
  const { asks, no } = roundOf(ctx, kind);
  if (no !== undefined) return { no };
  const now = new Date().toISOString();
  if (asks && (Date.parse(now) - Date.parse(asks.first)) / 60_000
    < dueAfter(asks.n - 1)) return { wait: asks.why };
  const t = owedTalk(readOrder(ctx.file), kind);
  try {
    const said = await stillNo(ctx, kind, note);
    if (asks?.n >= ASKS) rowGone(ctx.file, t.id);
    return { no: said };
  } catch (e) {
    const failed = { n: (asks?.n ?? 0) + 1, first: asks?.first ?? now,
      why: `${t.ruler} could not be asked about the changed build: `
        + e.message };
    keepRound(ctx, kind, { ...roundOf(ctx, kind), asks: failed });
    if (failed.n >= ASKS) {
      fileHeld(ctx.file, { order: ctx.jobNumber, matter: t.id,
        seat: t.ruler, why: `${kind} is held: ${failed.why}` });
    }
    return { wait: failed.why };
  }
}

/** A release opens a round, unless one is still running: then only what it
 * waited for is asked at once. True where a new one opened. */
export function takeRelease(ctx, kind) {
  if (!released(ctx, kind)) return false;
  const round = roundOf(ctx, kind);
  keepRound(ctx, kind, { ...(round ?? { built: 0 }), asks: undefined,
    released: true });
  return !round?.released;
}

/** The round's next build, counted before it is paid for: { words }, or
 * { wait } for the ruler, or {} where nothing more is bought. `note`: what
 * the comparison of the build as it stands says. */
export async function nextInRound(ctx, kind, note) {
  const on = owedTalk(readOrder(ctx.file), kind)?.id;
  const was = roundOf(ctx, kind);
  // one round until it passes or ends: a ruling on the ruled build itself
  // opens no new one
  const round = was ? { ...was, on } : { built: 0, on };
  const ruling = owedRuling(readOrder(ctx.file), kind);
  if (!ruling || round.built > 1 || unchanged(ctx, kind)) return {};
  if (!round.built) {
    keepRound(ctx, kind, { ...round, built: 1, seen: shownNow(ctx) });
    return { words: ruling };
  }
  const { no, wait } = await seenBy(ctx, kind, note);
  if (wait) return { wait };
  keepRound(ctx, kind, { ...roundOf(ctx, kind), no });
  if (!no) return {};
  keepRound(ctx, kind, { ...roundOf(ctx, kind), built: 2,
    seen: shownNow(ctx), no, asks: undefined });
  return { words: `${ruling} Having seen the changed build: ${no}` };
}

/** One build of the round by `build(words)`: { again } what it returned,
 * `over` true where nothing more is bought, `wait` why nothing is yet.
 * `spent()`: a round has ended, so only a release buys another. */
export async function roundBuild(ctx, kind, note, build, spent) {
  const on = owedTalk(readOrder(ctx.file), kind)?.id;
  const was = roundOf(ctx, kind) ?? { built: 0, on };
  takeRelease(ctx, kind);
  if (spent()) return { over: true };
  const { words, wait } = await nextInRound(ctx, kind, note);
  if (wait) return { wait };
  if (!words) return { over: true };
  const again = await build(words);
  // not connected: the build may still be made later, in a second try
  const unmade = (was.unmade ?? 0) + 1;
  const later = !again.ok && again.code === 'not-connected' && unmade < 2;
  if (later) keepRound(ctx, kind, { ...was, unmade });
  return { again, over: !again.ok && !later };
}
