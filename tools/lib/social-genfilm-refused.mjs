// What the realism judge refused, remembered beside the paid store
// (LEDGER 4zj): a refused shot is dropped from what is kept as paid for
// and its next ask carries the judge's reason; the shots it accepted are
// held for that next run, though the frame they open on will be new.
// An accepted shot is not judged again while its bytes are the same.
import { printOf } from './ask-print.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { createHash } from 'node:crypto';
import { heldRecord } from './paid-record.mjs';

const sha = (x) => createHash('sha256').update(x).digest('hex');
/** The memory of one film (`id`) in its folder. `entry(key)` is the
 * path of a paid answer, without its ending. */
export function refusals({ dir, id, entry }) {
  const file = path.join(dir, 'paid', `refused-${id}.json`);
  const was = heldRecord(file, dir) ?? {};
  const memo = { notes: was.notes ?? {}, held: was.held ?? {},
    passed: was.passed ?? [], refused: was.refused ?? [],
    takes: was.takes ?? {}, mends: was.mends ?? {},
    replaced: was.replaced ?? {}, why: was.why ?? {},
    seen: was.seen ?? {} };
  const asked = new Map();
  const save = () => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeAtomic(file, JSON.stringify(memo));
  };
  const drop = (key) => ['json', 'bin'].forEach((x) =>
    fs.rmSync(`${entry(key)}.${x}`, { force: true }));
  const fresh = new Set();
  return {
    film: id,
    /** A shot was asked: `words` name the ask but for its first frame. */
    asked(shot, key, words) {
      asked.set(shot, [...asked.get(shot) ?? [], { key, words }]);
    },
    wasRefused: (key) => memo.refused.includes(key),
    /** What the judge said of each refused take of these inputs. */
    refusedTakes: (key) => (memo.takes[key] ?? []).map((t) => t.why),
    /** A shot just paid for is a new take, whatever its bytes. */
    boughtNow: (shot) => fresh.add(shot),
    refuse(key, shot, take, why) {
      const all = memo.takes[key] ??= [];
      if (fresh.delete(shot) || !all.some((t) => t.take === take)) {
        all.push({ take, why });
      }
      save();
    },
    mended: (key) => memo.mends[key] ?? [],
    /** Takes back the change a released shot was to be made with: its ask
     * got no answer. Gives that change, or undefined. */
    unmend(release) {
      for (const [key, list] of Object.entries(memo.mends)) {
        const at = list.findIndex((m) => m.release === release);
        if (at < 0) continue;
        const [gone] = list.splice(at, 1);
        memo.mends[key] = list;
        save();
        return gone;
      }
      return undefined;
    },
    mend(key, shot, change) {
      (memo.mends[key] ??= []).push(change);
      memo.why[shot] = change.why;
      save();
    },
    /** Holds this run's accepted answers for every shot not in `ids`. */
    keepAllBut(ids) {
      memo.held = Object.fromEntries([...asked].filter(([shot]) =>
        !ids.includes(shot)));
      save();
    },
    replacedBy: (key) => memo.replaced[key],
    replace(key, by) { memo.replaced[key] = by; save(); },
    /** Why this shot is being bought again, where a director said. */
    reasonFor: (shot) => memo.why[shot],
    /** The accepted answer held for this ask, or undefined. */
    heldFor: (shot, words) => memo.held[shot]
      ?.find((h) => h.words === words)?.key,
    /** The words to add to a shot's scene after a no; '' without one. */
    note(shot, scene) {
      const n = memo.notes[shot];
      return n?.scene === scene ? ` ${n.why}` : '';
    },
    passed: (video) => memo.passed.includes(sha(fs.readFileSync(video))),
    /** The no already on file for these very bytes, or undefined. */
    verdictOf: (video, seconds) =>
      memo.seen[printOf(fs.readFileSync(video), seconds)],
    saw(video, seconds, v) {
      memo.seen[printOf(fs.readFileSync(video), seconds)] = v;
      save();
    },
    /** After the look: `ok` shots {id, file}, `no` {id, scene, why}. */
    judged({ ok, no }) {
      memo.passed.push(...ok.map((s) => sha(fs.readFileSync(s.file))));
      memo.held = {};
      for (const s of no) {
        if (s.keep) continue;
        for (const a of asked.get(s.id) ?? []) {
          drop(a.key);
          memo.refused.push(a.key);
        }
        memo.notes[s.id] = { scene: s.scene,
          why: String(s.why) };
      }
      if (no.length) for (const [shot, list] of asked) {
        if (!no.some((s) => s.id === shot)) memo.held[shot] = list;
      }
      save();
    },
  };
}
