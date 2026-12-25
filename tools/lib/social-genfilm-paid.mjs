// What a generated film has paid for is kept beside the piece, under
// the exact words and pictures it was asked with. A run that stops later
// (the join, a measure, the host) takes it up again instead of buying it
// twice, however many runs. A new purchase needs a changed input, and the
// call's record says which; the one exception is a shot the realism judge
// refused, dropped to be made again (social-genfilm-refused.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { openCall } from './paid-job.mjs';
import { asking } from './paid-asks.mjs';
import { countDoor } from './social-genfilm-calls.mjs';
import { refusals } from './social-genfilm-refused.mjs';
import { sends, TAKES } from './people-takes.mjs';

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
  fs.writeFileSync(`${file}.json`, JSON.stringify({
    bytes: Boolean(body), rest }));
}

function taken(file) {
  const was = held(`${file}.json`);
  if (!was || (was.bytes && !fs.existsSync(`${file}.bin`))) return null;
  return { ...was.rest, ...(was.bytes
    ? { bytes: fs.readFileSync(`${file}.bin`) } : {}) };
}

/** What each paid slot (a door, a shot) was last bought with. */
function bought(dir, id) {
  const file = path.join(dir, 'paid', `bought-${id}.json`);
  const was = held(file) ?? {};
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
    add(slot, key, args) {
      was[slot] = { keys: [...(was[slot]?.keys ?? []), key],
        parts: partsOf(args) };
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(was));
    },
  };
}

const partsOf = (args) => Object.fromEntries(Object.entries(args ?? {})
  .map(([k, v]) => [k, keyOf(k, v)]));

/** Two paid takes a shot (4k), whatever its words, and one more for each
 * release. Gives the count to add to; refuses past it. */
function takesOf(d, dir, id, shot, ask) {
  const bought = sends(dir, `shot ${id} ${shot}`);
  const talk = `film ${shot}`;
  const cap = TAKES + (d.talk?.gate?.(talk).releases ?? 0);
  if (bought.count() >= cap) {
    const why = `shot ${shot} has had its ${bought.count()} paid takes`;
    d.talk?.told?.({ key: talk, why });
    // nothing is sent: the ask's own count is left as it was
    ask.unsent();
    throw Object.assign(new Error(`${why} (4k): held until a person `
      + 'releases one more'), { unprepared: true });
  }
  return { ...bought, most: cap - bought.count(), sent: bought.add };
}

/** `d` with each paid door answering from `dir` when the same was asked
 * before. A door that throws keeps nothing. `id` names the film whose
 * refused shots are remembered (`d.refusals`). */
export function paidOnce(d, dir, id = 'film') {
  const entry = (key) => path.join(dir, 'paid', key);
  const memo = refusals({ dir, id, entry });
  const past = bought(dir, id);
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
      const slot = `${name} ${args.shot ?? ''}`.trim();
      let changed = past.changed(slot, key, args);
      if (changed === null) {
        if (!memo.wasRefused(key)) throw Object.assign(new Error(`${slot} was `
          + 'already paid for with these inputs and the kept answer is gone; '
          + 'change an input to buy it again'), { unprepared: true });
        changed = ['the realism judge refused the last one'];
      }
      const said = changed.length && memo.reasonFor(args.shot);
      const takes = name === 'shot'
        ? takesOf(d, dir, id, args.shot, ask) : null;
      // written down before it is asked for
      takes?.add();
      countDoor(dir, id, name, args, said ? [...changed, said] : changed);
      let got;
      let rendered = false;
      try {
        got = await d[name](takes
          ? { ...args, takes: { most: takes.most, sent: takes.sent,
            made: () => { rendered = true; } } }
          : args);
        ask.done();
      } catch (e) {
        // nothing came of the call, so it was no take
        if (!rendered) takes?.undo();
        // a lost answer is looked up, not bought again
        if (openCall(e)) ask.unsent(); else ask.failed(e);
        throw e;
      }
      keep(entry(key), got);
      past.add(slot, key, args);
      if (name === 'shot') memo.boughtNow(args.shot);
      return got;
    }]);
  return { ...d, ...Object.fromEntries(wrapped), refusals: memo };
}
