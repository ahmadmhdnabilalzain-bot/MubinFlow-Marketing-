// The written modules wait, filed beside their talks, for the talks to be
// confirmed: a late yes goes on with them and nothing is written again.
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { waitingAt } from './waiting-work.mjs';
import { inject } from './own-module.mjs';
import { latestTalk, meteredSay, ruledMet, ruledStop, talksAt, upSeats }
  from './judge-talk.mjs';
import { unsettled } from './talk-state.mjs';

/** The waiting modules of this plan, filed beside `talkFile`. */
export function modulesWaiting(talkFile, plan) {
  const file = waitingAt(talkFile.replace(/(\.json)?$/, '-waiting.json'));
  const key = JSON.stringify(plan.needsModule.map((n) => n.what));
  return {
    get: () => (file.get()?.key === key ? file.get().made : undefined),
    put: (made) => file.put({ key, made }),
    /** `m` written again takes its place among those waiting. */
    keep: (m) => {
      const had = file.get();
      if (had) {
        file.put({ ...had, made: had.made.map((x) => (
          x.id === m.id ? m : x)) });
      }
    },
    drop: file.drop,
  };
}

/** The waiting modules back in the page, tried there again. */
export async function putBack(deps, plan, made, file, root) {
  for (const m of made) inject(file, m.id, m.js);
  return deps.interact(file, { ...plan, needsModule: [] }, { root });
}

/** The talk on `base` that is already closed over its module: nothing to
 * ask about it again. `dropped` where its ruling ends the module. */
export function closedOn(talks, base) {
  const talk = latestTalk(talks, base);
  if (!talk || unsettled(talk)) return null;
  return { talk, dropped: ruledStop(talk) && !ruledMet(talk) };
}

/** The modules' talks on file: only a missing confirmation is asked, and
 * each one still held has its row; TalkHeld where one is. */
export async function owedModules(talkFile, ctx, deps, file) {
  const kept = talksAt(talkFile);
  const { rule, have } = upSeats(meteredSay({ job: ctx.jobNumber,
    root: deps.jobsRoot, step: 'website-interaction-module',
    door: deps.ask ?? claudeAsk }));
  await unfinished({ talks: kept.talks, save: kept.save,
    order: ctx.jobNumber, matter: 'interaction module', rule, have,
    ...(ctx.file ? { file: ctx.file } : { dir: path.dirname(file) }),
    of: (t) => t.channel === 'module-review',
    material: () => fs.readFileSync(file, 'utf8') });
}
