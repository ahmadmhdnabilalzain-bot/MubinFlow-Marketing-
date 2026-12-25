// The written modules wait, filed beside their talks, for the talks to be
// confirmed: a late yes goes on with them and nothing is written again.
// Each talk carries the hash of the code judged in it: its yes is that
// code's alone.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { unfinished } from './talk-unfinished.mjs';
import { waitingAt } from './waiting-work.mjs';
import { inject } from './own-module.mjs';
import { latestTalk, ruledMet, ruledStop, talksAt } from './judge-talk.mjs';
import { talksUnder } from './talk-seats.mjs';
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

const codeKey = (code) => createHash('sha256').update(code).digest('hex');
const against = (talk) => ruledStop(talk) && !ruledMet(talk);

/** A closed talk on `base` that says this module needs no asking: its
 * ruling ends the module (`dropped`), or its yes was about this `code`. */
export function closedOn(talks, base, code) {
  const last = latestTalk(talks, base);
  if (!last) return null;
  if (!unsettled(last) && against(last)) return { talk: last, dropped: true };
  const talk = talksUnder(talks, base).find((t) => t.code === codeKey(code)
    && !unsettled(t) && !against(t));
  return talk ? { talk, dropped: false } : null;
}

/** Runs one module's talk, then marks it with the code judged in it, held
 * or not. A talk closed before this run keeps its own mark. */
export async function bound({ talks, save }, base, judged, run) {
  const had = latestTalk(talks, base);
  const old = had && !unsettled(had) ? had.id : undefined;
  try {
    return await run();
  } finally {
    const talk = latestTalk(talks, base);
    if (talk && talk.id !== old && judged()) {
      talk.code = codeKey(judged());
      save();
    }
  }
}

/** The modules' talks on file: only a missing confirmation is asked, and
 * each one still held has its row; TalkHeld where one is. */
export async function owedModules(talkFile, ctx, file, { rule, have }) {
  const kept = talksAt(talkFile);
  await unfinished({ talks: kept.talks, save: kept.save,
    order: ctx.jobNumber, matter: 'interaction module', rule, have,
    ...(ctx.file ? { file: ctx.file } : { dir: path.dirname(file) }),
    of: (t) => t.channel === 'module-review',
    material: () => fs.readFileSync(file, 'utf8') });
}
