// The written modules are kept beside their talks: a late yes goes on with
// them, and no later run writes them again. Each talk carries the hash of
// the code judged in it: its yes is that code's alone, and a module whose
// filed code changed on disk is judged anew.
import { keptRefused } from './lift-gate.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { unfinished } from './talk-unfinished.mjs';
import { waitingAt } from './waiting-work.mjs';
import { bundle, filedCode, inject } from './own-module.mjs';
import { latestTalk, ruledMet, ruledStop, talksAt } from './judge-talk.mjs';
import { talksUnder } from './talk-seats.mjs';
import { sentBack, unsettled, stillHolds }
  from './talk-state.mjs';

/** The kept modules of this plan, filed beside `talkFile`. */
export function modulesWaiting(talkFile, plan) {
  const file = waitingAt(talkFile.replace(/(\.json)?$/, '-waiting.json'));
  const key = JSON.stringify(plan.needsModule.map((n) => n.what));
  return {
    get: () => (file.get()?.key === key ? file.get().made : undefined),
    put: (made) => file.put({ key, made }),
    /** The one with this id, as it waits. */
    one: (id) => file.get()?.made.find((x) => x.id === id),
    /** `m` written again takes its place among those waiting. */
    keep: (m) => {
      const had = file.get();
      if (had) {
        file.put({ ...had, made: had.made.map((x) => (
          x.id === m.id ? m : x)) });
      }
    },
  };
}

/** Each kept module in its code as it now stands: a filed one is the file
 * on disk, built again where that changed. */
async function asOnDisk(deps, made) {
  const out = [];
  for (const m of made) {
    const code = m.filed
      ? filedCode(m.id, deps.catalogueRoot) ?? m.code.trim() : m.code.trim();
    if (code === m.code.trim()) {
      out.push(m);
      continue;
    }
    const built = await bundle(code, deps);
    if (built.bad) return { bad: built.bad };
    out.push({ ...m, code, words: '', js: built.js, edited: true });
  }
  return { made: out };
}

/** The kept modules back in the page and tried there: `{ made, faults }`,
 * no `made` where they are to be written, which is where none is kept or
 * the page no longer takes unchanged ones that no talk waits on. */
export async function putBack(at, waiting, talks) {
  const { deps, plan, file, root } = at;
  const kept = waiting.get();
  if (!kept) return { faults: [] };
  const disk = await asOnDisk(deps, kept);
  const { bad } = disk;
  let { made } = disk;
  if (bad) return { made: kept, faults: bad.map((f) => `interaction: ${f}`) };
  const tried = () => {
    for (const m of made) inject(file, m.id, m.js);
    return deps.interact(file, { ...plan, needsModule: [] }, { root });
  };
  let faults = await tried();
  // a run died before the page had taken a new one: the one before stands
  if (faults.length && made.some((m) => m.before)) {
    made = made.map((m) => m.before ?? m);
    waiting.put(made);
    faults = await tried();
  }
  const anew = faults.length && !made.some((m) => m.edited)
    && stillHolds(talks).length === 0;
  return anew ? { faults: [] } : { made, faults };
}

const codeKey = (code) => createHash('sha256').update(code).digest('hex');
const against = (talk) => (ruledStop(talk) && !ruledMet(talk))
  || keptRefused(talk);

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
export async function owedModules(talkFile, ctx, file, { rule, have, lift }) {
  const kept = talksAt(talkFile);
  await unfinished({ talks: kept.talks, save: kept.save,
    order: ctx.jobNumber, matter: 'interaction module', rule, have, lift,
    ...(ctx.file ? { file: ctx.file } : { dir: path.dirname(file) }),
    // a released talk is its module's own to carry on: it seats the maker
    of: (t) => t.channel === 'module-review' && !sentBack(t),
    material: () => fs.readFileSync(file, 'utf8') });
}
