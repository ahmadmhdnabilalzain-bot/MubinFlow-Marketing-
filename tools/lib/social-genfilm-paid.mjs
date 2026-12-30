// What a generated film has paid for is kept beside the piece, under
// the exact words and pictures it was asked with. A run that stops later
// (the join, a measure, the host) takes it up again instead of buying it
// twice, however many runs. A new purchase needs a changed input, and the
// call's record says which; the one exception is a shot the realism judge
// refused, dropped to be made again (social-genfilm-refused.mjs).
import { writeAtomic } from './atomic-write.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { keptJson, paidFile, paidPrint } from './needed-file.mjs';
import { openCall } from './paid-job.mjs';
import { asking } from './paid-asks.mjs';
import { NO_ANSWER } from './picture-identity.mjs';
import { STOPPED, stoppedNow } from './stop-look.mjs';
import { atPlace } from './paid-place.mjs';
import { alone, letGo, saveWhole } from './paid-jobs.mjs';
import { countDoor } from './social-genfilm-calls.mjs';
import { heldRecord } from './paid-record.mjs';
import { refusals } from './social-genfilm-refused.mjs';

/** The paid doors of the film (social-genfilm-ports.mjs). */
export const PAID = ['speech', 'voiceCheck', 'shot', 'restyle',
  'music'];

const sha = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 24);

// bytes in an ask count by what they hold, never by where they stand
function keyOf(name, args) {
  return sha(JSON.stringify([name, args], function hashed(k, v) {
    return Buffer.isBuffer(this[k]) ? sha(this[k]) : v;
  }));
}

function keep(file, got) {
  const { bytes, content, files: _f, ...rest } = got;
  const body = bytes ?? content;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (body) saveWhole(`${file}.bin`, body);
  saveWhole(`${file}.json`, JSON.stringify({
    bytes: Boolean(body), ...(body ? { sha: paidPrint(body) } : {}), rest }));
  fs.rmSync(`${file}.json.released`, { force: true });
  // this record holds the bytes now: the provider's job is let go
  letGo(rest.paidRecords);
  got.stored?.();
}

/** What was paid for at `file`, or null where nothing was. */
function taken(file) {
  const at = { dir: path.dirname(path.dirname(file)) };
  const was = keptJson(`${file}.json`, 'paid answer', at);
  if (was === null) return null;
  return { ...was.rest, ...(was.bytes
    ? { bytes: paidFile(`${file}.bin`, was.sha, at) } : {}) };
}

/** What each paid slot (a door, a shot) was last bought with. */
function bought(dir, id) {
  const file = path.join(dir, 'paid', `bought-${id}.json`);
  const was = heldRecord(file, dir) ?? {};
  return {
    /** Why this is a new purchase: the inputs that changed, [] when the
     * slot was never bought, null when the same ask was bought before. */
    changed(slot, key, args) {
      const last = was[slot];
      if (!last) return [];
      if (last.keys.includes(key)) return null;
      const now = partsOf(args);
      return [...new Set([...Object.keys(now), ...Object.keys(last.parts)])]
        .filter((k) => now[k] !== last.parts[k]);
    },
    /** Whether this film's own record says it bought `key`. */
    has: (slot, key) => Boolean(was[slot]?.keys.includes(key)),
    takes: (slot) => was[slot]?.keys.length ?? 0,
    add(slot, key, args) {
      was[slot] = { keys: [...(was[slot]?.keys ?? []), key],
        parts: partsOf(args) };
      fs.mkdirSync(path.dirname(file), { recursive: true });
      writeAtomic(file, JSON.stringify(was));
    },
  };
}

const partsOf = (args) => Object.fromEntries(Object.entries(args ?? {})
  .map(([k, v]) => [k, keyOf(k, v)]));

// the jobs behind an answer are the store's own matter, not the film's
const answerOf = ({ paidRecords: _jobs, ...got }) => got;

const NONE = { done() {}, failed() {}, unsent() {} };

/** `d` with each paid door answering from `dir` when the same was asked
 * before. A door that throws keeps nothing. `id` names the film whose
 * refused shots are remembered (`d.refusals`). */
export function paidOnce(d, dir, id = 'film') {
  const entry = (key) => path.join(dir, 'paid', key);
  const memo = refusals({ dir, id, entry });
  const past = bought(dir, id);
  const buy = (name) => async (args) => {
      // a shot is judged, so it is this film's alone; one this film's own
      // record bought under the bare ask is still its own
      const bare = keyOf(name, args);
      const key = name !== 'shot' || past.has(`shot ${args.shot ?? ''}`
        .trim(), bare) ? bare : sha(`${id} ${bare}`);
      let had = taken(entry(key));
      if (name === 'shot') {
        const { start: _first, ...rest } = args;
        const words = sha(`${id} ${keyOf(name, rest)}`);
        const held = !had && args.start && memo.heldFor(args.shot, words);
        // accepted last run: kept, though the frame it opens on is new
        had ??= held ? taken(entry(held)) : null;
        if (held && had) keep(entry(key), had);
        memo.asked(args.shot, key, words);
      }
      if (had) {
        letGo(had.paidRecords);
        return answerOf(had);
      }
      if (await stoppedNow()) throw new Error(STOPPED);
      // the same shot, whatever its words: they are rewritten on a retry
      // the real doors count their own sends (paid-call.mjs)
      const ask = d.counted ? NONE : asking(path.join(dir, 'paid'),
        sha(JSON.stringify([id, name, args.shot ?? '', args.model ?? '',
          ...(args.release ? [args.release] : [])])));
      const slot = `${name} ${args.shot ?? ''}`.trim();
      if (ask.refused) {
        throw Object.assign(new Error(`${name}${args.shot
          ? ` ${args.shot}` : ''}: ${ask.refused}`), { unprepared: true });
      }
      let changed = past.changed(slot, key, args);
      const freed = fs.existsSync(`${entry(key)}.json.released`);
      if (changed === null && freed) changed = ['its paid file was released'];
      if (changed === null) {
        if (!memo.wasRefused(key)) throw Object.assign(new Error(`${slot} was `
          + 'already paid for with these inputs and the kept answer is gone; '
          + 'change an input to buy it again'), { unprepared: true });
        changed = ['the realism judge refused the last one'];
      }
      const said = changed.length && memo.reasonFor(args.shot);
      // written down before it is asked for
      countDoor(dir, id, name, args, said ? [...changed, said] : changed);
      try {
        // the take: how often this shot of this film was bought before
        const got = await atPlace(`film/${id}/${slot}/${past.takes(slot)}`,
          () => d[name](args),
        // a shot bought and not on file is collected, whatever its words
          name === 'shot');
        keep(entry(key), got);
        past.add(slot, key, args);
        ask.done();
        if (name === 'shot') memo.boughtNow(args.shot);
        return answerOf(got);
      } catch (e) {
        // a lost answer is looked up, not bought again
        // only a provider's no counts: a look, a wait and a lost send
        // are not tries of the ask (paid-call.mjs)
        if (e?.state === 'lost' || openCall(e)
          || String(e?.message).includes(STOPPED)) {
          ask.unsent();
        } else ask.failed(e);
        const change = args.release
          && (e.state === 'lost' || NO_ANSWER.test(e.message))
          && memo.unmend(args.release);
        if (change) d.talk.unanswered(change.talk, change.slot, e);
        throw e;
      }
  };
  // one run at a time for one thing: a second waits, then finds it kept
  const wrapped = PAID.filter((n) => d[n]).map((name) => [name,
    (args) => alone(path.join(dir, 'paid', 'locks', `${sha(
      `${id} ${name} ${args.shot ?? ''}`)}.lock`), () => buy(name)(args))]);
  return { ...d, ...Object.fromEntries(wrapped), refusals: memo };
}
