// A comparison of a build that failed in all its tries (build-match,
// bar-compare): one row, whose go-on by the release tool gives that build
// its tries anew. The order keeps which build the row is of (compareHeld),
// so a row that is gone while that stands was released. A new build or a
// passed one drops both, and asks nothing.
import { fileHeld, rowGone, rowOn } from './held-file.mjs';
import { openRows } from './held-rows.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { uae } from './make-util.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const matterOf = (kind, stamp) => `${kind}:compare:${stamp}`;

/** Failed compares of the build `stamp` since its last go-on. */
export function comparesSince(order, key, stamp) {
  const all = list(order[key]).filter((t) => t.record === stamp);
  return all.slice(all.findLastIndex((t) => t.kind === 'again') + 1)
    .filter((t) => t.kind === 'compare').length;
}

const without = (order, kind) => {
  const { [kind]: _gone, ...rest } = order.compareHeld ?? {};
  return rest;
};

/** Gives the comparison up: the row, the build it is of and `also` are one
 * write. `ctx`: { file, jobNumber }; `q`: { kind, stamp, why, also }. */
export function giveUpCompare({ file, jobNumber }, q) {
  const { kind, stamp, why, also = {} } = q;
  // given up for good: that is the one row from here
  rowGone(file, `${kind}:silent:`);
  const order = readOrder(file);
  const next = { ...order, ...also,
    approvals: [...list(order.approvals)],
    compareHeld: { ...order.compareHeld, [kind]: stamp } };
  rowOn(next, { order: jobNumber, matter: matterOf(kind, stamp),
    seat: 'creative-director', why: `${kind} is held: ${why}. A go-on on `
      + 'this row compares the build again; words alone ask nothing' });
  if (JSON.stringify(next) !== JSON.stringify(order)) writeOrder(file, next);
}

/** The row goes, with what the order keeps of it. */
export function endCompare({ file }, kind) {
  const order = readOrder(file);
  const stamp = order.compareHeld?.[kind];
  if (!stamp) return;
  rowGone(file, matterOf(kind, stamp));
  const fresh = readOrder(file);
  writeOrder(file, { ...fresh, compareHeld: without(fresh, kind) });
}

/** Takes up what became of the row before the build `stamp` is compared:
 * released, its tries are counted anew from here and `clear` is taken off
 * the order, in one write. `q`: { kind, key, stamp, clear }. */
export function takeCompare(ctx, { kind, key, stamp, clear = [] }) {
  const order = readOrder(ctx.file);
  const held = order.compareHeld?.[kind];
  if (!held) return;
  if (held !== stamp) return endCompare(ctx, kind);
  if (openRows(ctx.file, ctx.jobNumber)
    .some((r) => r.matter === matterOf(kind, stamp))) return;
  const next = { ...order, compareHeld: without(order, kind),
    [key]: [...list(order[key]),
      { kind: 'again', record: stamp, at: uae(Date.now()) }] };
  for (const name of clear) delete next[name];
  writeOrder(ctx.file, next);
}
