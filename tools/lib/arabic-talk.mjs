// The arabic-pass talk, one place (org/talk-channels.json): the writer
// of Arabic reads what an agent or its gate made of it, the Arabic seat
// answers what is open, and the manager above both rules after three
// rounds. No work goes on while the talk is not confirmed.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CHANGED, message, ruled, had, MEND, REREAD }
  from './arabic-talk-says.mjs';
import { verdictFaults } from './arabic-verdict.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { fileHeld, fileHeldIn } from './held-file.mjs';
import { settle, talkProblems } from './talks.mjs';
import { onNewWork } from './talk-ruling.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ARABIC_SEAT = 'arabic-editor';

const shaOf = (v) => createHash('sha256').update(JSON.stringify(v))
  .digest('hex').slice(0, 16);

/** The talk of one piece of Arabic, for `settle`. `say(role, move, task)`
 * is the seat's own call; `mend(ruling)` changes the open lines; `known()`
 * gives the brief and the client's words for the manager who rules. */
export function arabicSpec({ id, writer, about, shown, save, read, mend,
  say, open, work, known }) {
  return { id, channel: 'arabic-pass', opener: writer,
    answerer: ARABIC_SEAT, event: 'opener', about, handed: shown, save, read,
    again: (_w, t) => mend('', t),
    rule: async (t) => ruled(say, t, { known: await known?.() ?? '', shown,
      open: open() }),
    // the mend's answer is data, never filed as anyone's words
    act: onNewWork(work, async (order, t) => {
      await mend(`The ruling, which you follow: ${order}`, t);
    }),
    have: (who, t) => had(say, who, t, who === ARABIC_SEAT) };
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
  const got = await message((task) => say(writer, 'read', task, t), 'verdict',
    `${kept.open.length ? REREAD : CHANGED}\n\n${JSON.stringify(due)}`,
    { from: 'reader', to: 'maker' });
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
  const sentBack = await message((asked) => say(ARABIC_SEAT, 'mend', asked, t),
    'work', `${MEND}\n\n${JSON.stringify(task)}`,
    { from: 'maker', to: 'reader' });
  const got = byId(sentBack.lines);
  const lost = task.filter((l) => !String(got.get(l.id) ?? '').trim());
  if (lost.length) throw new Error(`the Arabic seat answered no line for ${
    lost.map((l) => l.id).join(', ')}`);
  const next = sent.map((l) => ({ ...l, ar: got.get(l.id) ?? now.get(l.id)
    ?? l.ar }));
  kept.r = await gate(next, ...rest);
  kept.r.lines ??= next;
  return `${sentBack.words}\nlines: ${JSON.stringify([...got])}`;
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
  work: () => kept.r.lines, known: run.known,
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
 * order?, job?, about? }, `order` the order's file, `about()` the brief
 * and the client's own words:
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
    tell: teller(where), known: where.about }, file);
  // a refusal the writer accepted stays on record, and is not replayed:
  // a later run asks the gate again
  if (!out.approved) fs.renameSync(file, file.replace(/json$/, 'refused.json'));
  return out;
};
