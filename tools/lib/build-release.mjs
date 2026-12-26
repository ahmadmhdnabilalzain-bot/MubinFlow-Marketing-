// The account manager's release of a build the manager ruled against
// (org/talk-channels.json, build-compare): the builder gets the ruling and
// may build on it again. The release is seen by its going: the row the
// held order filed for the builder is no longer open. `kind` is the
// comparison: build-match or bar-compare.
import { MAKER, owedRuling } from './build-talk.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { openRows } from './held-rows.mjs';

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
