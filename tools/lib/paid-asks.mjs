// A paid ask that fails is sent twice at most, then held with the reason
// (owner: credits are not wasted). The count is written before the send,
// so a killed run is counted too; an answer clears it.
import fs from 'node:fs';
import path from 'node:path';
import { UsageRefusal } from './usage.mjs';

export const ASKS = 2;
/** What a paid make that never answered is called: lost, never refused. */
export const LOST = 'tried twice, nothing came back';
/** The same, as a refusal says it: callers read "no answer came". */
export const LOST_SAID = `no answer came; ${LOST}`;

/** A count kept in the one-file form (`<at>.json`), read once and moved
 * into the folder; the old file goes only when the new ones stand. */
function carry(at) {
  const old = `${at}.json`;
  let was;
  try {
    was = JSON.parse(fs.readFileSync(old, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return;
    throw e;
  }
  fs.mkdirSync(at, { recursive: true });
  for (let n = 1; n <= Math.min(was.sent, ASKS); n += 1) {
    try {
      fs.writeFileSync(path.join(at, `${n}.json`),
        JSON.stringify(was.why ? { why: was.why } : {}), { flag: 'wx' });
    } catch (e) {
      // another process is moving the same count
      if (e.code !== 'EEXIST') throw e;
    }
  }
  fs.rmSync(old, { force: true });
}

/** Takes a free send: one file each, made only if it is not there, so
 * two processes never take the same one. Null when both are taken. */
function take(at) {
  fs.mkdirSync(at, { recursive: true });
  for (let n = 1; n <= ASKS; n += 1) {
    const f = path.join(at, `${n}.json`);
    try {
      fs.writeFileSync(f, '{}', { flag: 'wx' });
      return f;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
    }
  }
  return null;
}

const whyOf = (at) => fs.readdirSync(at).map((f) => {
  // a send still out has no reason yet
  const text = fs.readFileSync(path.join(at, f), 'utf8');
  return text.startsWith('{"why"') ? JSON.parse(text).why : null;
}).find(Boolean);

/** Counts one send of `key`. Returns why it is refused, or the ways to
 * close it: `done` (answered), `failed(why)`, `unsent` (nothing went). */
export function asking(dir, key) {
  const at = path.join(dir, 'asks', key);
  carry(at);
  const f = take(at);
  if (!f) {
    const why = whyOf(at);
    // no send left a reason: both died with no answer
    return { refused: !why || why.includes(LOST)
      ? `${LOST}: held, and no more is asked`
      : `it was asked twice and failed twice (${why}): held, and no more `
        + 'is asked' };
  }
  const unsent = () => fs.rmSync(f, { force: true });
  return {
    done: () => fs.rmSync(at, { recursive: true, force: true }),
    // refused by the spend gate: nothing went, nothing was charged
    failed: (why) => {
      if (why instanceof UsageRefusal) return unsent();
      fs.mkdirSync(at, { recursive: true });
      return fs.writeFileSync(f,
        JSON.stringify({ why: String(why?.message ?? why) }));
    },
    unsent,
  };
}
