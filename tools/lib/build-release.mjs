// The account manager's release of a build the manager ruled against
// (org/talk-channels.json, build-compare). The release is seen by its
// going: the row the held order filed for the builder is no longer open.
// It opens one round: one build on the confirmed ruling, and a second only
// where the ruler, having seen the first, says no in its own words. `kind`
// is the comparison: build-match or bar-compare.
import path from 'node:path';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { MAKER, owedRuling, stillNo } from './build-talk.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { openRows } from './held-rows.mjs';
import { seenOf } from './page-seen.mjs';

const rowsOf = (ctx, kind) => openRows(ctx.file, ctx.jobNumber)
  .filter((r) => r.matter.startsWith(`${kind}/${MAKER}/`));

/** Keeps on the order the builder's row its hold filed. */
export function rowFiled(ctx, kind) {
  const row = rowsOf(ctx, kind)[0];
  const order = readOrder(ctx.file);
  if (!row || order.releaseRows?.[kind] === row.matter) return;
  writeOrder(ctx.file, { ...order,
    releaseRows: { ...order.releaseRows, [kind]: row.matter } });
}

/** True once for each release that sends the build back to the builder. */
export function released(ctx, kind) {
  const order = readOrder(ctx.file);
  if (!ctx.maker || !order.releaseRows?.[kind] || rowsOf(ctx, kind).length
    || !owedRuling(order, kind)) return false;
  const { [kind]: _gone, ...rows } = order.releaseRows;
  writeOrder(ctx.file, { ...order, releaseRows: rows });
  return true;
}

/** What a visitor can see of the build as it stands. */
export function shownNow(ctx) {
  const order = readOrder(ctx.file);
  const dir = buildRecordOf(order)?.rec.buildDir;
  return (dir && seenOf(path.resolve(path.dirname(ctx.file), dir))?.mark)
    ?? buildOf(order, ctx.file)?.sha256;
}

export const roundOf = (ctx, kind) =>
  readOrder(ctx.file).releasedRounds?.[kind];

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

/** The words of the round's next build, counted before it is paid for; or
 * null: nothing more is bought. `note`: what the comparison of the build
 * as it stands says. */
export async function nextInRound(ctx, kind, note) {
  const round = roundOf(ctx, kind);
  const ruling = owedRuling(readOrder(ctx.file), kind);
  if (!ruling || round.built > 1 || unchanged(ctx, kind)) return null;
  if (!round.built) {
    keepRound(ctx, kind, { built: 1, seen: shownNow(ctx) });
    return ruling;
  }
  const no = round.no ?? await stillNo(ctx, kind, note);
  keepRound(ctx, kind, { ...round, no });
  if (!no) return null;
  keepRound(ctx, kind, { built: 2, seen: shownNow(ctx), no });
  return `${ruling} Having seen the changed build: ${no}`;
}

/** One build of the round by `build(words)`: { again } what it returned,
 * `over` true where nothing more is bought. */
export async function roundBuild(ctx, kind, note, build) {
  const was = roundOf(ctx, kind);
  const words = await nextInRound(ctx, kind, note);
  if (!words) return { over: true };
  const again = await build(words);
  // not connected: the build may still be made later
  const later = !again.ok && again.code === 'not-connected';
  if (later) keepRound(ctx, kind, was);
  return { again, over: !again.ok && !later };
}
