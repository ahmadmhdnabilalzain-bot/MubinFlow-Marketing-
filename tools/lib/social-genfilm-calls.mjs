// Every paid call of a film is written down before it is asked for, with
// its price from the table in code (4ys: no money limit stands before
// launch, so nothing is refused here; the count is shown instead).
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { shotUsd, voiceUsd } from './social-genfilm-price.mjs';
import { MUSIC_MICROS } from './social-genfilm-plan.mjs';

const MUSIC_MINUTE = MUSIC_MICROS / 1e6;

const file = (dir, id) => path.join(dir, `${id}-paid-calls.json`);

export const paidCalls = (dir, id) => (fs.existsSync(file(dir, id))
  ? JSON.parse(fs.readFileSync(file(dir, id), 'utf8')) : []);

export function countCall(dir, id, what, usd, changed = []) {
  fs.mkdirSync(dir, { recursive: true });
  const all = [...paidCalls(dir, id), { what,
    usd: usd === null ? null : Math.round(usd * 1000) / 1000,
    ...(changed.length ? { changed } : {}) }];
  writeAtomic(file(dir, id), `${JSON.stringify(all, null, 1)}\n`);
}

/** One call of a paid door of the film, written down before it is made.
 * `usd` is null where the table in code holds no price for that door. */
export function countDoor(dir, id, name, a, changed) {
  const test = name === 'shot' && /^test(\d+)$/.exec(String(a.shot));
  const what = test ? `test take ${test[1]} ${a.model ?? 'happy_wan'}`
    : name === 'shot' ? `shot ${a.shot}`
    : name === 'speech' ? 'voice' : name;
  const usd = name === 'shot' ? shotUsd(a.model ?? 'happy_wan', a.seconds,
    a.video, a.size) : name === 'speech' ? voiceUsd(a.text)
    : name === 'music' ? (a.seconds / 60) * MUSIC_MINUTE : null;
  countCall(dir, id, what, usd, changed);
}
