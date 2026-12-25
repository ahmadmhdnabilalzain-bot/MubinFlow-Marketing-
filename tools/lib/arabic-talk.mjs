// The arabic-pass talk, one place (org/talk-channels.json): the writer
// of Arabic reads what an agent or its gate made of it, the Arabic seat
// answers what is open, and the manager above both rules after three
// rounds. No work goes on while the talk is not confirmed.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CONFIRM, verdictFaults } from './arabic-verdict.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { fileHeld, fileHeldIn } from './held-file.mjs';
import { RULE_ASK, settle, talkProblems } from './talks.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { holds } from './talk-say.mjs';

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
  if (bad.length) throw new Error(`the writer's answer is not usable: ${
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
  if (lost.length) throw new Error(`the Arabic seat answered no line for ${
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
  // a side that does not confirm leaves the talk open: nothing goes on,
  // and the Account Manager is told
  const stop = (why, cause) => {
    run.tell(spec.id, why);
    return new Error(why, cause && { cause });
  };
  let t;
  try { t = await settle(kept.talks, spec); } catch (e) {
    throw stop(`${e.message}; ${talkProblems(kept.talks).join('; ')}`, e);
  }
  const open = talkProblems([t]);
  if (open.length) throw stop(open.join('; '));
  return kept.r;
}

/** Files the held row on the order where the caller has one, else in the
 * gate's own folder; once a talk. */
const teller = ({ dir, order, job = null }) => (matter, why) => {
  const row = { order: job, matter, seat: ARABIC_SEAT, why };
  return order ? fileHeld(order, row) : fileHeldIn(dir, row);
};

/** `gate(lines, ...rest)` with the writer's own word on whatever it
 * changed or refused. `opts(...rest)` -> { writer, dir, say?, changes?,
 * order?, job? }, `order` the order's file:
 * `changes: false` where the writer reads every line later anyway. A gate
 * carries its live seats as `gate.say`. */
export const writerGate = (gate, opts) => async (sent, ...rest) => {
  const where = opts(...rest);
  const { writer = 'copywriter', dir, say = gate.say?.(...rest),
    changes = true } = where;
  const file = path.join(dir, `talk-arabic-gate-${shaOf([writer, sent])}`
    + '.json');
  let kept = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  if (!kept) {
    const r = await gate(sent, ...rest);
    if (r.approved && (!changes || changed(sent, r).length === 0)) return r;
    kept = { first: r, r, open: [] };
  }
  kept.talks ??= [];
  if (!say) throw new Error('the Arabic gate changed or refused words and '
    + 'no writer seat is there to confirm it: nothing goes on');
  const out = await talked({ gate, rest, sent, writer, say, kept,
    tell: teller(where) }, file);
  // a refusal the writer accepted stays on record, and is not replayed:
  // a later run asks the gate again
  if (!out.approved) fs.renameSync(file, file.replace(/json$/, 'refused.json'));
  return out;
};
