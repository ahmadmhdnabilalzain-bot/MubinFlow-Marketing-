// `visual-flow.mjs bar-compare <order.json> --version n [--by owner
// --verdict passes|weaker --note ..]` (LEDGER 5af): on an owner-judged
// order the owner gives the verdict on the comparison; on any other the
// engine's seat does it (sector-bar-step), or this command asks it.
import { buildOf, buildRecordOf, versionFaults } from './build-folder.mjs';
import { ownerJudges } from './judge-by.mjs';
import { refuse, uae } from './make-util.mjs';
import { barFor } from './sector-bar.mjs';
import { barCompareStep, fileCompare } from './sector-bar-step.mjs';

const VERDICTS = ['passes', 'weaker'];

function ownerEntry(order, file, opts) {
  const by = String(opts.by ?? '').trim();
  const note = String(opts.note ?? '').trim();
  if (!by || !VERDICTS.includes(opts.verdict)) {
    throw new Error('bar compare: this order is judged by its owner: '
      + 'give --by <owner> --verdict passes|weaker');
  }
  if (opts.verdict === 'weaker' && !note) {
    throw new Error('bar compare: a weaker verdict needs --note');
  }
  const rec = buildRecordOf(order);
  const version = Number(opts.version);
  const faults = versionFaults(order, version);
  if (faults.length > 0) throw new Error(faults.join('; '));
  const weaker = opts.verdict === 'weaker';
  return { version, record: rec.stamp,
    build: { sha256: buildOf(order, file).sha256 },
    row: barFor(order).row.id, weaker, by, at: uae(Date.now()),
    returns: weaker ? [{ seat: 'web-developer', aspect: 'design',
      why: note }] : [] };
}

/** `deps`: { read, write, ask, shoot, frames, maker }. */
export async function barCompareCommand(file, opts, deps) {
  const order = deps.read(file);
  const bar = barFor(order);
  if (!bar.ok) return refuse([`bar compare: ${bar.why}`]);
  try {
    if (ownerJudges(order)) {
      deps.write(file, fileCompare(order, ownerEntry(order, file, opts)));
      return console.log(`BAR-COMPARE ${file}: ${opts.verdict}`);
    }
    const r = await barCompareStep({ file, jobNumber: opts['job-number'],
      deps });
    if (!r.ok) return refuse([r.message]);
    console.log(`BAR-COMPARE ${file}: ${r.note ?? 'passes'}`);
  } catch (e) { return refuse([e.message]); }
}
