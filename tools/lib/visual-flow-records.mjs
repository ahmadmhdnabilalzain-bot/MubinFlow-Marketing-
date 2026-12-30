// The step records of a made document, and the same gates `step` puts
// them through (LEDGER 4lc).
import { gateProblems } from './step-gates.mjs';
import { doneProblems } from './step-loop.mjs';
import { uae } from './make-util.mjs';

/** A run's time; now, when it names none. */
const timeOf = (at) => uae(at ? Date.parse(at) : Date.now());

/** The talks on `artifact` the order keeps confirmed: a record names
 * them. An open one stays on the order, which holds the approval. */
const talksOn = (order, artifact) => (order.talks ?? []).filter((t) =>
  t.state === 'confirmed' && t.id.split(':')[1] === artifact);

/** The step records of a made document: one for each run, a signer's
 * return as `changes-asked` and the last as `approved`. */
export function recordsOf(order, artifact, runs, files) {
  const talks = talksOn(order, artifact);
  let round = 0;
  let returns = 0;
  return runs.map((r) => {
    const sign = r.kind === 'sign-off';
    if (!sign) round += 1;
    const back = sign && r.status !== 'signed-off';
    const rec = { artifact, role: r.role, kind: sign ? 'sign-off' : 'make',
      model: r.model ?? 'unknown', round, files, findings: 0,
      points: [], talks, returns, done: true,
      decidedBy: sign ? r.role : null,
      started: timeOf(r.run?.startedAt),
      finished: timeOf(r.run?.endedAt),
      costUsd: r.costUsd ?? 0, orderFileVersion: order.orderVersion ?? 1,
      ...(sign ? { verdict: back ? 'changes-asked' : 'approved' } : {}),
      ...(r.loop?.ownerLift ? { ownerLift: r.loop.ownerLift } : {}) };
    if (back) returns += 1;
    return rec;
  });
}

/** The director's sign-off of a made document its review approved: the
 * make loop's own sign-off record (LEDGER 4ld). */
export function directorSignOff(order, made, { version, model }) {
  const [rec] = recordsOf(order, made.artifact, [{ role: made.role,
    kind: 'sign-off', status: 'signed-off', model }], made.files);
  return { ...rec, round: made.round, version,
    reviewFile: made.reviewFile, reviewFiles: made.reviewFiles };
}

/** Why the records are refused as `step` would refuse them. */
export function recordProblems(order, recs, agents) {
  return recs.flatMap((r) => [...gateProblems(r, { agents,
    orderVersion: order.orderVersion, businessRead: order.businessRead,
    businessVersion: order.businessRead?.version,
    cardPicked: Boolean(order.ownerPick?.card) }), ...doneProblems(r)]);
}

/** The yes of the one who asked for a ruled document's new version, as its
 * sign-off (LEDGER 5dp): `by` read it and took it. */
export const askerSignOff = (made, by) => ({ kind: 'sign-off',
  verdict: 'approved', artifact: made.artifact, role: by,
  version: made.round, round: made.round, files: made.files });
