// What a generated film has paid for is kept beside the piece, under
// the exact words and pictures it was asked with. A run that stops later
// (the join, a measure, the host) takes it up again instead of buying it
// twice; a changed ask is a new one. An answer that can never pass is
// not kept for ever: after REUSES takings it is bought anew. A shot the
// realism judge refused is dropped at once (social-genfilm-refused.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { openCall } from './paid-job.mjs';
import { asking } from './paid-asks.mjs';
import { countDoor } from './social-genfilm-calls.mjs';
import { refusals } from './social-genfilm-refused.mjs';

/** The paid doors of the film (social-genfilm-ports.mjs). */
export const PAID = ['speech', 'voiceCheck', 'shot', 'restyle',
  'music'];
export const REUSES = 4;

const sha = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 24);

// bytes in an ask count by what they hold, never by where they stand
function keyOf(name, args) {
  return sha(JSON.stringify([name, args], function hashed(k, v) {
    return Buffer.isBuffer(this[k]) ? sha(this[k]) : v;
  }));
}

const held = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return null;
  }
};

function keep(file, got) {
  const { bytes, content, files: _f, ...rest } = got;
  const body = bytes ?? content;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (body) fs.writeFileSync(`${file}.bin`, body);
  fs.writeFileSync(`${file}.json`, JSON.stringify({ uses: 0,
    bytes: Boolean(body), rest }));
}

function taken(file) {
  const was = held(`${file}.json`);
  if (!was || was.uses >= REUSES
    || (was.bytes && !fs.existsSync(`${file}.bin`))) return null;
  fs.writeFileSync(`${file}.json`, JSON.stringify({ ...was,
    uses: was.uses + 1 }));
  return { ...was.rest, ...(was.bytes
    ? { bytes: fs.readFileSync(`${file}.bin`) } : {}) };
}

/** `d` with each paid door answering from `dir` when the same was asked
 * before. A door that throws keeps nothing. `id` names the film whose
 * refused shots are remembered (`d.refusals`). */
export function paidOnce(d, dir, id = 'film') {
  const entry = (key) => path.join(dir, 'paid', key);
  const memo = refusals({ dir, id, entry });
  const wrapped = PAID.filter((n) => d[n]).map((name) => [name,
    async (args) => {
      const key = keyOf(name, args);
      let had = taken(entry(key));
      if (name === 'shot') {
        const { start: _first, ...rest } = args;
        const words = keyOf(name, rest);
        const held = !had && args.start && memo.heldFor(args.shot, words);
        // accepted last run: kept, though the frame it opens on is new
        had ??= held ? taken(entry(held)) : null;
        if (held && had) keep(entry(key), had);
        memo.asked(args.shot, key, words);
      }
      if (had) return had;
      // the same shot, whatever its words: they are rewritten on a retry
      const ask = asking(path.join(dir, 'paid'), sha(JSON.stringify(
        [id, name, args.shot ?? '', args.model ?? ''])));
      if (ask.refused) throw Object.assign(new Error(`${name}${args.shot
        ? ` ${args.shot}` : ''}: ${ask.refused}`), { unprepared: true });
      // written down before it is asked for
      countDoor(dir, id, name, args);
      try {
        const got = await d[name](args);
        ask.done();
        keep(entry(key), got);
        return got;
      } catch (e) {
        // a lost answer is looked up, not bought again
        if (openCall(e)) ask.unsent(); else ask.failed(e?.message ?? e);
        throw e;
      }
    }]);
  return { ...d, ...Object.fromEntries(wrapped), refusals: memo };
}
