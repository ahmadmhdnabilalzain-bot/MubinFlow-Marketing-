// The account manager's release of a build the manager ruled against
// (org/talk-channels.json, build-compare): the builder gets the ruling and
// may build on it again. The release is seen by its going: the row the
// held order filed is no longer open.
import { MAKER, owedRuling } from './build-talk.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { openRows } from './held-rows.mjs';

const rowsOf = (ctx) => openRows(ctx.file, ctx.jobNumber)
  .filter((r) => r.matter.startsWith(`build-match/${MAKER}/`));

/** Keeps on the order the row its hold filed. */
export function rowFiled(ctx) {
  const order = readOrder(ctx.file);
  const told = order.buildMatchTold;
  const row = told && rowsOf(ctx)[0];
  if (!row || told.row === row.matter) return;
  writeOrder(ctx.file, { ...order,
    buildMatchTold: { ...told, row: row.matter } });
}

/** True where the release sends the build back: the order is told no
 * longer, and the repairs are counted anew from here. */
export function reopened(ctx, told, at) {
  if (!ctx.maker || !told.row || rowsOf(ctx).length
    || !owedRuling(readOrder(ctx.file), 'build-match')) return false;
  const { buildMatchTold: was, ...order } = readOrder(ctx.file);
  writeOrder(ctx.file, { ...order, buildMatchTries: [
    ...(order.buildMatchTries ?? []),
    { kind: 'release', record: was.record, at }] });
  return true;
}
