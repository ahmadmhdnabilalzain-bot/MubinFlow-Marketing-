// `new-concepts <order.json> --said "<words>" --by owner`: the owner
// asks for concepts again. The signed round and everything made on it
// is set aside (kept in `superseded`), and the old pick stays on record
// as history, so the next `council` and `make` start a new round.
import path from 'node:path';
import { openMakeHost, refuse, uae } from './make-util.mjs';
import { supersede } from './visual-flow-filing.mjs';

const ROUND = ['council-record', 'website-concept',
  'website-concept-pictures', 'concept-preview', 'website-copy',
  'website-visuals', 'website-design', 'website-motion', 'website-build',
  'build-match', 'bar-compare'];
const OF_THE_PICK = ['ownerPick', 'councilRun'];

const word = (v) => typeof v === 'string' && v.trim().length > 0;

export async function newConceptsCommand(file, opts, deps) {
  const order = deps.read(file);
  const bad = [];
  if (!order.ownSite) bad.push('new-concepts is for our own site');
  if (!word(opts.said)) bad.push('new-concepts needs --said "<words>"');
  if (opts.by !== 'owner') bad.push('new-concepts needs --by owner');
  if (!(order.signed ?? []).includes('website-concept')) {
    bad.push('new-concepts: no signed concept round to set aside');
  }
  if (bad.length > 0) return refuse(bad);
  const w = await openMakeHost(file, order);
  try {
    for (const artifact of ROUND) {
      const doc = order.records?.findLast((r) => r.artifact === artifact)
        ?.files?.[0];
      await supersede(w, file, order, artifact,
        doc ? path.resolve(doc) : '');
    }
  } finally { await w.close(); }
  if (order.ownerPick) {
    order.pastPicks = [...(order.pastPicks ?? []), { ...order.ownerPick,
      replacedBy: { said: opts.said, date: uae(Date.now()).slice(0, 10) } }];
  }
  for (const key of OF_THE_PICK) delete order[key];
  deps.write(file, order);
  console.log(`NEW ROUND ${file}: the signed concepts are set aside`);
}
