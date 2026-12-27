// The arabic-pass talk, one place (org/talk-channels.json): the writer
// of Arabic reads what an agent or its gate made of it, the Arabic seat
// answers what is open, and the manager above both rules after three
// rounds. No work goes on while the talk is not confirmed.
import { keptJson } from './needed-file.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CONFIRM, verdictFaults } from './arabic-verdict.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { fileHeld, fileHeldIn, placeGone } from './held-file.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { neverLifted } from './lift-ask.mjs';
import { RULE_ASK, settle, talkProblems } from './talks.mjs';
import { atHome } from './talk-home.mjs';
import { onNewWork, Refused } from './talk-ruling.mjs';
import { holds } from './talk-say.mjs';
import { sentBack, unlifted, waits }
  from './talk-state.mjs';
import { bare, holding } from './same-words.mjs';
import { superseded } from './talk-superseded.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ARABIC_SEAT = 'arabic-editor';

const CHANGED = 'You wrote these Arabic lines. The Arabic gate changed '
  + 'some (`now`) or refused them (`held`). Say whether you accept what '
  + 'it did. Where you do not, name the lines and why. Answer one JSON '
  + 'object {"settled":true|false,"words":"…","open":[{"id","why"}]}. '
  + holds('approval', 'change');
const MEND = 'The writer of these Arabic lines does not accept what was '
  + 'done to the ones named. Answer each with the line that stands: '
  + 'Modern Standard Arabic, names in Latin letters. Answer one JSON '
  + 'object {"lines":[{"id","ar"}]}, one for each.';

const shaOf = (v) => createHash('sha256').update(JSON.stringify(v))
  .digest('hex').slice(0, 16);

const parsed = (text) => {
  try { return JSON.parse(/\{[\s\S]*\}/.exec(String(text))?.[0] ?? 'null'); }
  catch { return null; }
};

/** The talk of one piece of Arabic, for `settle`. `say(role, move, task)`
 * is the seat's own call; `mend(ruling)` changes the open lines. */
export function arabicSpec({ id, writer, about, shown, save, read, mend,
  say, open, work }) {
  return { id, channel: 'arabic-pass', opener: writer,
    lift: neverLifted('a fault about Arabic words is hard; new wording '
      + 'that passes frees it, or the ruling "change it"'),
    answerer: ARABIC_SEAT, event: 'opener', about, handed: shown, save, read,
    material: work,
    again: (_w, t) => mend('', t),
    rule: async (t) => {
      return await say(t.ruler, 'rule', `${JSON.stringify(
        { turns: t.turns, open: open() })}\n${RULE_ASK}`);
    },
    // the mend's answer is data, never filed as anyone's words
    act: onNewWork(work, async (order, t) => {
      await mend(`The ruling, which you follow: ${order}`, t);
    }, { free: true }),
    have: (who, t) => say(who, 'have', `--- the ruling ---\n${t.answer}`) };
}

const byId = (lines) => new Map(list(lines).map((l) => [l.id, l.ar]));

/** What the gate made of the lines sent: [{ id, en, wrote, now }]. */
const changed = (sent, r) => {
  const now = byId(r.lines ?? sent);
  return sent.filter((l) => now.has(l.id) && now.get(l.id) !== l.ar)
    .map((l) => ({ id: l.id, en: l.en, wrote: l.ar, now: now.get(l.id) }));
};

const shownOf = (sent, r) => (r.approved ? changed(sent, r)
  : sent.map((l) => ({ id: l.id, en: l.en, wrote: l.ar,
    now: byId(r.lines).get(l.id) ?? l.ar,
    held: r.heldBecause ?? true })));

async function readBy(run, t) {
  const { writer, say, kept, sent } = run;
  const lines = shownOf(sent, kept.r);
  const open = new Set(kept.open.map((o) => o.id));
  const due = lines.filter((l) => !open.size || open.has(l.id));
  const got = parsed(await say(writer, 'read', `${kept.open.length
    ? CONFIRM : CHANGED}\n\n${JSON.stringify(due)}`, t));
  const bad = verdictFaults(got ?? {}, due.map((l) => l.id));
  if (bad.length) throw new Refused(`the writer's answer is not usable: ${
    bad.map((b) => b.fault).join('; ')}`);
  kept.open = list(got.open);
  return { settled: got.settled, words: got.words };
}

/** The Arabic seat's lines, then the gate again on what now stands. */
async function mendBy(run, ruling, t) {
  const { say, kept, sent, gate, rest } = run;
  const now = byId(kept.r.lines ?? sent);
  const task = sent.filter((l) => kept.open.some((o) => o.id === l.id))
    .map((l) => ({ id: l.id, en: l.en, ar: now.get(l.id) ?? l.ar,
      why: `${kept.open.find((o) => o.id === l.id).why} ${ruling}`.trim() }));
  const got = byId(parsed(await say(ARABIC_SEAT, 'mend',
    `${MEND}\n\n${JSON.stringify(task)}`, t))?.lines);
  const lost = task.filter((l) => !String(got.get(l.id) ?? '').trim());
  if (lost.length) throw new Refused(`the Arabic seat answered no line for ${
    lost.map((l) => l.id).join(', ')}`);
  const next = sent.map((l) => ({ ...l, ar: got.get(l.id) ?? now.get(l.id)
    ?? l.ar }));
  kept.r = await gate(next, ...rest);
  kept.r.lines ??= next;
  return JSON.stringify([...got]);
}

async function talked(run, file) {
  const { kept, writer, say, sent } = run;
  const save = () => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeAtomic(file, `${JSON.stringify(kept, null, 2)}\n`);
  };
  const shown = JSON.stringify(shownOf(sent, kept.first));
  const spec = arabicSpec({ id: `arabic-pass:gate:${path.basename(file,
    '.json')}`, writer, save, say, shown, open: () => kept.open,
  work: () => kept.r.lines,
  about: kept.first.approved ? 'the Arabic gate changed lines you wrote'
    : 'the Arabic gate refused lines you wrote',
  read: (t) => readBy(run, t), mend: (ruling, t) => mendBy(run, ruling, t) });
  // a held or silent talk has the door's own row, under this home
  atHome(kept.talks, run.home);
  // a side that does not confirm leaves the talk open: nothing goes on,
  // and the Account Manager is told
  const stop = (why, cause) => {
    run.tell(spec.id, why);
    run.renew(spec.id);
    return new Error(why, cause && { cause });
  };
  let t;
  try { t = await settle(kept.talks, spec); } catch (e) {
    throw stop(`${e.message}; ${talkProblems(kept.talks).join('; ')}`, e);
  }
  const open = talkProblems([t]);
  if (open.length) throw stop(open.join('; '));
  run.passed();
  return kept.r;
}

/** New wording passed: an earlier talk held on these lines is replaced by
 * it, and its row ends (no ruling ever lifted it). */
function replace({ dir, file, piece, same, by }) {
  for (const row of openRows(file)) {
    const name = /^arabic-pass:gate:([\w-]+)/.exec(row.talk ?? '')?.[1];
    const at = name && path.join(dir, `${name}.json`);
    if (row.piece !== piece || !row.places?.some(same)
      || row.talk === by || !fs.existsSync(at)) continue;
    const kept = JSON.parse(fs.readFileSync(at, 'utf8'));
    const i = kept.talks.findIndex((t) => t.id === row.talk);
    const t = kept.talks[i];
    if (i < 0 || !(unlifted(t) || sentBack(t) || (by && waits(t)))) continue;
    kept.talks[i] = superseded(t, by ?? 'new wording that passed');
    writeAtomic(at, `${JSON.stringify(kept, null, 2)}\n`);
    changeRows(file, row.order, row.matter, () => null);
    // the place's one row is the newer talk's, with how often renewed
    if (by) {
      changeRows(file, row.order, by, (r) => (
        { ...r, again: (row.again ?? 0) + 1 }));
    }
  }
}

/** Where the gate's row lies, and what its lines are of: the words may
 * change before the hold is over, the place in the piece does not. */
function placed({ dir, order, job = null, piece, places, whole }, sent) {
  if (!piece) throw new Error('the Arabic gate is not told what its lines '
    + 'are of: a hold on them could never be taken off');
  const at = places ?? sent.map((l) => l.id);
  const where = order ?? dir;
  const lines = sent.map((l) => `${l.id} "${l.ar}"`).join(', ');
  const same = (p) => at.includes(p);
  const rows = order ? { rows: order } : { dir };
  const file = order ?? path.join(dir, 'order.json');
  const home = { ...rows, job, piece, data: { places: at },
    reason: `Lines: ${lines}` };
  return {
    home,
    /** Files the row, in the place of one for the same lines' place. */
    tell(matter, why) {
      placeGone(where, piece, same, matter);
      // the door has filed this talk's row already
      if (openRows(file).some((r) => r.talk === matter)) return undefined;
      const row = { order: job, matter, seat: ARABIC_SEAT, piece,
        places: at, why: `${why}. Lines: ${lines}` };
      return order ? fileHeld(order, row) : fileHeldIn(dir, row);
    },
    /** Refused again: this talk's row takes over the place's. */
    renew: (by) => {
      if (dir) replace({ dir, file, piece, same, by });
    },
    /** The gate closed well here: a piece read whole holds nothing. */
    passed: () => {
      const over = whole ? () => true : same;
      if (dir) replace({ dir, file, piece, same: over });
      placeGone(where, piece, over);
    },
  };
}

/** The kept talk of `writer` that still holds these very lines but for
 * spaces, case and punctuation; its lines are the ones judged. */
function refusedFile(dir, writer, sent) {
  if (!fs.existsSync(dir)) return null;
  for (const name of fs.readdirSync(dir)) {
    if (!/^talk-arabic-gate-[0-9a-f]+\.json$/.test(name)) continue;
    const file = path.join(dir, name);
    const kept = keptJson(file, 'kept Arabic talk', { dir });
    if (kept?.sent && kept.writer === writer && holding(kept.talks)
      && bare(JSON.stringify(kept.sent)) === bare(JSON.stringify(sent))) {
      return file;
    }
  }
  return null;
}

/** `gate(lines, ...rest)` with the writer's own word on whatever it
 * changed or refused. `opts(...rest)` -> { writer, dir, say?, changes?,
 * order?, job? }, `order` the order's file:
 * `changes: false` where the writer reads every line later anyway. A gate
 * carries its live seats as `gate.say`. */
export const writerGate = (gate, opts) => async (sent, ...rest) => {
  const where = opts(...rest);
  const { writer = 'copywriter', dir, say = gate.say?.(...rest),
    changes = true } = where;
  const held = placed(where, sent);
  const file = refusedFile(dir, writer, sent) ?? path.join(dir,
    `talk-arabic-gate-${shaOf([writer, sent])}.json`);
  let kept = keptJson(file, 'kept Arabic talk', { dir });
  if (!kept) {
    const r = await gate(sent, ...rest);
    if (r.approved && (!changes || changed(sent, r).length === 0)) {
      held.passed();
      return r;
    }
    kept = { first: r, r, open: [], writer, sent };
  }
  kept.talks ??= [];
  // the judged lines stand: a respaced copy of them is them
  const judged = kept.sent ?? sent;
  if (!say) throw new Error('the Arabic gate changed or refused words and '
    + 'no writer seat is there to confirm it: nothing goes on');
  const out = await talked({ gate, rest, sent: judged, writer, say, kept,
    tell: held.tell, renew: held.renew, passed: held.passed,
      home: held.home }, file);
  // a refusal the writer accepted stays on record, and is not replayed:
  // a later run asks the gate again
  if (!out.approved) fs.renameSync(file, file.replace(/json$/, 'refused.json'));
  return out;
};
