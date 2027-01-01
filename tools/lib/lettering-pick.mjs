// The designer seat picks the one change that belongs to the name; code
// performs it; the craft gate and then the judge must pass it. Anything
// unclear fails: no lettering, no lockup.
import { aloneOf } from './strict-answer.mjs';
import { keptRefused, whyRefused } from './lift-gate.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { atHome } from './talk-home.mjs';
import { FACES, draw, options } from './lettering-draw.mjs';
import { letteringFaults } from './lettering-craft.mjs';
import { ROUNDS } from './logo-rounds.mjs';
import crypto from 'node:crypto';
import { judgeTalk, latestTalk, ruledMet, ruledStop, TriesSpent }
  from './judge-talk.mjs';
import { talkProblems } from './talks.mjs';
import { filedWork } from './talk-baseline.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { unsettled } from './talk-state.mjs';
import { askerCheck, checked } from './talk-seat.mjs';

const TRIES = ROUNDS.lettering;

const taskOf = (name, about, offered, notes, symbol) => `The name `
  + `"${name}" is to be drawn as lettering.`
  + `${about ? ` About the business: ${about}` : ''}\n`
  + (symbol ? 'It is set beside the symbol (the picture attached) and the '
    + 'two are judged as one drawing: pick the change that belongs with '
    + 'it.\n' : '')
  + 'Code can make exactly one of these changes. Pick the one that belongs '
  + 'to this name and business, and say why in full.\n'
  + `${offered.map((o) => `${o.id}: ${o.what}`).join('\n')}\n`
  + 'Reply with JSON only: {"choice":"<id>","why":"..."}'
  + (notes.length ? `\nRefused so far:\n${notes.join('\n')}` : '');

/** The designer's choice, said alone. */
export const choiceSaid = (text) => aloneOf(text);

class NoDrawing extends TriesSpent {}

/** The designer's next drawing that passes the craft gate, or null when
 * its tries are spent. `run` holds the name, the offer and the notes. */
async function drawing(run) {
  const { name, face, about, symbol, ask, offered, notes } = run;
  while (run.bad < TRIES) {
    const asked = taskOf(name, about, offered, notes, symbol);
    const got = choiceSaid(await ask(asked, { symbol }));
    const pick = offered.find((o) => o.id === got?.choice);
    if (!pick || String(got.why ?? '').length < 12) {
      notes.push('that was not one of the ids with its reason');
      run.bad += 1;
      continue;
    }
    const made = draw(face, name, pick);
    const change = { letter: pick.letter, what: pick.what, why: got.why };
    const faults = await letteringFaults({ name, font: face,
      master: made.svg, changes: [change] });
    if (!faults.length) return { pick, made, change };
    notes.push(`${pick.id}: ${faults.join('; ')}`);
    run.bad += 1;
  }
  return null;
}

/** A ruling against the drawing: the designer is told it and draws once
 * more, and the judge who asked reads that drawing before the talk ends.
 * One drawn by a run that stopped is read, never drawn again. */
const ruledDraw = ({ run, next, now, look, talks, save }) => {
  const drawn = filedWork({
    now: () => now()?.made.svg,
    // the talk on file may be a copy of the one the act was handed
    save: (t) => {
      talks.find((x) => x.id === t.id).ruledOn = t.ruledOn;
      return save?.();
    },
    make: async (order) => {
      run.notes.push(`The manager ruled: ${order}`);
      run.bad = TRIES - 1;
      await next();
      return now().change.why;
    },
  });
  const read = (t) => askerCheck(t, () => look(),
    { drawing: now().change }, save);
  return Object.assign(checked(Object.assign(drawn, { free: true }), read),
    { unread: drawn.unread });
};

/** A drawing is filed the moment it is made, waiting until a talk takes
 * it: a later run goes on with that drawing and draws nothing. `made` is
 * the file: { get(key), put(key, drawing), brief }, `brief` being the hash
 * of what it is drawn from: another brief, and the drawing does not count. */
const filing = (made, base, symbol) => {
  const beside = symbol
    ? crypto.createHash('sha256').update(symbol).digest('hex') : '';
  const had = made?.get(base);
  const brief = made?.brief ?? '';
  const other = !!had && had.brief !== brief;
  return { had: had && !other && had.beside === beside ? had : null, other,
    put: (drawn, waiting) => made?.put(base,
      { ...drawn, beside, brief, waiting }) };
};

/** The judge's talk with the designer over the drawn name. */
async function judged(run, { judge, talks, save, up, made }) {
  const { name, face, symbol, notes } = run;
  const base = `lettering/${face}/${name}`;
  const file = filing(made, base, symbol);
  let now = file.had;
  const next = async () => {
    const drawn = await drawing(run);
    if (!drawn) throw new NoDrawing();
    now = drawn;
    file.put(now, true);
  };
  const taken = latestTalk(talks, base);
  // the talk has ended on this drawing and lets it stand: nothing is asked
  if (now && taken && !unsettled(taken) && !ruledStop(taken)) {
    return { talk: taken, now, file };
  }
  const talk0 = () => latestTalk(talks, base);
  const look = async () => {
    const verdict = await judge({ name, svg: now.made.svg,
      change: now.change, symbol });
    // no words: asked once more, then held on the talk's row
    if (verdict?.unread) return { settled: false, words: '' };
    const settled = verdict?.ok === true;
    // the judge's reasons, else its whole reply: never a line of ours
    const why = (verdict?.reasons ?? []).join('; ') || verdict?.said;
    if (!settled) notes.push(`${now.pick.id}: ${why}`);
    return { settled, words: why };
  };
  // a talk left answered is read on the version drawn now
  if (!now && latestTalk(talks, base)?.state !== 'open') await next();
  const talk = await judgeTalk(talks, { base, channel: 'lettering-judge',
    opener: 'creative-director', answerer: 'graphic-designer',
    material: () => now?.made.svg ?? 'No drawing was made in this run.',
    // a new brief: an earlier ruling has seen none of its points
    reopen: file.other,
    about: `The name "${name}" drawn as lettering was handed over.`,
    event: 'opener',
    look, save,
    up: up && { ...up, act: ruledDraw({ run, next, now: () => now, look,
      talks, save }) },
    remake: async () => {
      await next();
      return now.change.why;
    } });
  return { talk, now, file };
}

/** The order's folder above `dir`, where the talk's own door files its
 * row; `dir` itself where no order lies above. One matter, one row. */
const orderFolder = (dir) => {
  for (let at = dir, up = 0; up < 3; up += 1, at = path.dirname(at)) {
    if (fs.existsSync(path.join(at, 'order.json'))) return at;
  }
  return dir;
};

/** A ruled talk with its drawing on file is carried on by judged(), which
 * seats the maker: the early look, which seats none, stands aside. */
const carriesOn = (talks, base, made) => latestTalk(talks, base)?.ruler
  !== undefined && made?.get(base) !== undefined;

/** The faults where a talk on the drawing still misses a confirmation,
 * asked for that alone; the helper files and removes its row in `dir`.
 * A run with no order folder keeps its rows nowhere. */
async function stillHeld(base, { talks, save, up, job, dir, made }) {
  const rowsDir = dir && orderFolder(dir);
  try {
    await unfinished({ talks, save, order: job, matter: base,
      ...(dir ? { dir: rowsDir } : { on: {} }), channel: 'lettering-judge',
      rule: up?.rule, have: up?.have, lift: up?.lift,
      material: () => made?.get(base)?.made.svg
        ?? 'No drawing was made in this run.' });
  } catch (e) {
    if (!e.held) throw e;
    return [e.message];
  }
  return undefined;
}

/** { ok, lettering, change } or { ok: false, faults }. `judge` sees the
 * drawn master beside the symbol and answers { ok, reasons, said }; `up` is
 * the ruling's seats and `talks` where the talk is kept. */
export async function letterName({ name, face, about, symbol, ask, judge,
  talks = [], save, up, job = name, dir, made }) {
  if (!FACES[face]) return { ok: false, faults: [`no such face: ${face}`] };
  const offered = options(face, name, { symbol });
  if (!offered.length) {
    return { ok: false, faults: [`no change fits "${name}" in ${face}`] };
  }
  if (dir) atHome(talks, { file: path.join(dir, 'held.json'), job });
  const kept = () => stillHeld(`lettering/${face}/${name}`,
    { talks, save, up, job, dir, made });
  const base = `lettering/${face}/${name}`;
  const stuck = carriesOn(talks, base, made) ? undefined : await kept();
  if (stuck) return { ok: false, faults: stuck };
  const notes = [];
  const run = { name, face, about, symbol, ask, offered, notes, bad: 0 };
  let got;
  try {
    got = await judged(run, { judge, talks, save, up, made });
  } catch (e) {
    if (!(e instanceof NoDrawing)) throw e;
    return { ok: false, faults: [...notes, ...talkProblems(talks)] };
  }
  const { talk, now, file } = got;
  // the talk of this run, left without its confirmations, holds here
  const left = await kept();
  if (left) return { ok: false, faults: [...notes, ...left] };
  const open = talkProblems([talk]);
  const refused = keptRefused(talk, { dir, job });
  if (refused || open.length || (ruledStop(talk) && !ruledMet(talk))) {
    return { ok: false, faults: [...notes, ...open,
      ...(refused ? [whyRefused(talk.id)] : [])] };
  }
  file.put(now, false);
  const { svg, ...lettering } = now.made;
  return { ok: true, lettering, change: now.change };
}
