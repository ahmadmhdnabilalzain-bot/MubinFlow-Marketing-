// An answer bought for a people talk is kept the moment it arrives, before
// the talk is saved, by the print of the whole request: the words asked
// about. Work read again after another hand wrote takes the kept one; it is
// let go as soon as the work ends, so a later asking is a new one.
import { keptJson } from './needed-file.mjs';
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { print } from './picture-identity.mjs';

const passes = new AsyncLocalStorage();

/** The answer to `request`: the kept one, else `ask()`, then kept. */
export async function answered(dir, request, ask) {
  const used = passes.getStore();
  if (!used) return ask();
  const { model, system, task, files = [] } = request;
  const file = path.join(dir, 'people', 'answers', `${print(JSON.stringify(
    [model, system, task, files.map((f) => print(f.bytes))]))}.json`);
  // asked twice in one pass is a second asking, never the first's answer
  const again = used.has(file);
  used.add(file);
  const had = again ? null
    : keptJson(file, 'kept person answer', { dir });
  if (had !== null) return had;
  const got = await ask();
  if (got.text?.trim()) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeAtomic(file, JSON.stringify(got));
  }
  return got;
}

/** One pass over a piece of work. Its answers stay only where the pass
 * ended on a talk that moved, for the pass that reads again. */
export async function onePass(fn) {
  const used = new Set();
  let moved = false;
  try {
    return await passes.run(used, fn);
  } catch (e) {
    // an unreadable answer stays: it was bought once
    moved = Boolean(e.moved || e.unreadable);
    throw e;
  } finally {
    if (!moved) used.forEach((file) => fs.rmSync(file, { force: true }));
  }
}
