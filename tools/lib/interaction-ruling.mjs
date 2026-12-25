// The interaction plan under a ruling: the director makes it once more
// under the ruling, and only the reviewer's own yes to the new plan takes
// it on. Else it is held and the Account Manager is told.
import fs from 'node:fs';
import { fileHeld } from './held-file.mjs';
import { PASS } from './interaction-plan.mjs';
import { latestTalk, ruledStop } from './judge-talk.mjs';
import { held, onNewWork } from './talk-ruling.mjs';
import { askerCheck } from './talk-seat.mjs';
import { LATER, settle } from './talks.mjs';

/** The plan made once more on a ruling (`remake`), taken only where the
 * reviewer, reading it (`look`), says yes in its own words. */
export function ruledRework(work, remake, look, keep) {
  const made = onNewWork(work, remake);
  return Object.assign(async (order, t) => {
    const did = await made(order, t);
    if (did === LATER || did.nothing) return did;
    const read = async () => JSON.stringify(await look());
    return await askerCheck(t, read, {}, keep) ? did : { nothing: true };
  }, { counted: true, free: true });
}

/** `run` the talk under `base`. A ruled remake that brought nothing new,
 * or failed, has its second try at once (`spec` carries the seats), so
 * that the run which refuses the plan is the run which holds it. */
export async function ruledRun(run, talks, base, spec) {
  const due = (t) => ruledStop(t) && !t.acted;
  const once = (go) => go().catch((e) => {
    const t = latestTalk(talks, base);
    if (t && due(t)) return t;
    throw e;
  });
  const talk = await once(run);
  return due(talk) && !held(talk)
    ? once(() => settle(talks, { ...spec, id: talk.id })) : talk;
}

/** A plan held under the ruling: the Account Manager's row on the order,
 * and the refusal the step ends with. */
export function heldPlan(ctx, talk) {
  const why = talk.turns.some((x) => x.refusal)
    ? `the plan stays under ${PASS} and the ruling stops it`
    : 'the ruling is not acted on';
  if (held(talk) && ctx.file && fs.existsSync(ctx.file)) {
    fileHeld(ctx.file, { order: ctx.jobNumber, matter: talk.id,
      seat: 'creative-director', why: `${talk.id} is held: ${why}` });
  }
  return new Error(`talk ${talk.id}: ${why}: the plan is held, it goes to `
    + 'our own team, never to the client');
}
