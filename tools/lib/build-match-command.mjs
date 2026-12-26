// `visual-flow.mjs build-match <order.json> --version n [--concept id]
// [--by owner --verdict match|differs --note ..]` (LEDGER 4qh):
// captures the built page and files one comparison with the picture the
// owner approved. A `differs` entry is filed too, and keeps the final
// approval shut until a later one matches.
import { approvedPictures, fileMatch } from './build-match.mjs';
import { compareBuild } from './build-match-compare.mjs';
import { standing } from './build-match-step.mjs';
import { ownerJudges } from './judge-by.mjs';
import { buildTalks, matched } from './build-talk.mjs';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';
import { withUsage } from './usage.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['judge:page-layout'];

/** A seat's comparison of this very build, on file, else null. */
function onFile(order, file, opts) {
  const was = ownerJudges(order) ? null : standing(order, file);
  const kept = was && approvedPictures(order)
    .find((p) => p.concept === was.concept);
  return was?.version === Number(opts.version) && kept?.sha256 === was.picture
    && (!opts.concept || was.concept === opts.concept) ? was : null;
}

/** A new comparison, logged and filed on the order. */
async function keep(file, order, entry, deps) {
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'client', id: entry.by }, 'order-file',
      undefined, 'build-match', `version ${entry.version} ${entry.verdict
      } the approved picture of ${entry.concept}`);
    deps.write(file, fileMatch(order, entry));
  } finally { await w.close(); }
}

/** `deps`: { read, write, ask, capture }. */
export async function buildMatchCommand(file, opts, deps) {
  const order = deps.read(file);
  const ask = deps.ask ?? (async (a) => {
    const { claudeAsk } = await import('./claude-ask.mjs');
    return withUsage({ actions: ACTIONS,
      job: opts['job-number'], step: 'build-match',
      role: 'creative-director', service: 'website',
      root: process.env.MF_JOBS_ROOT, spend: order.spend },
    () => claudeAsk(a));
  });
  // what is on file is not bought again
  const have = onFile(order, file, opts);
  let entry = have;
  try {
    entry ??= await compareBuild(order, file, opts,
      { ask, capture: deps.capture });
  } catch (e) { return refuse([e.message]); }
  if (!have) await keep(file, order, entry, deps);
  // unmetered here: the talk meters each call under the seat that speaks
  const speak = deps.ask ?? (async (a) =>
    (await import('./claude-ask.mjs')).claudeAsk(a));
  await buildTalks({ file, jobNumber: opts['job-number'], deps:
    { ask: speak, jobsRoot: process.env.MF_JOBS_ROOT } }, 'build-match',
  matched(entry));
  console.log(`BUILD-MATCH ${file}: version ${entry.version} `
    + `${entry.verdict}${entry.note ? ` (${entry.note})` : ''}`);
  if (entry.verdict !== 'match') process.exitCode = 1;
}
