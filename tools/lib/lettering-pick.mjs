// The designer seat picks the one change that belongs to the name; code
// performs it; the craft gate and then the judge must pass it. Anything
// unclear fails: no lettering, no lockup.
import { FACES, draw, options } from './lettering-draw.mjs';
import { letteringFaults } from './lettering-craft.mjs';
import { ROUNDS } from './logo-rounds.mjs';
import { judgeTalk, latestTalk, ruledMet, ruledStop, TriesSpent }
  from './judge-talk.mjs';
import { talkProblems } from './talks.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { askerCheck, checked } from './talk-seat.mjs';

const TRIES = ROUNDS.lettering;

const taskOf = (name, about, offered, notes, symbol) => `The name `
  + `"${name}" is to be drawn as lettering.`
  + `${about ? ` About the business: ${about}` : ''}\n`
  + (symbol ? 'It is set beside the symbol (the picture attached) and the '
    + 'two are judged as one drawing: pick the change that belongs with '
    + 'it.\n' : '')
  + 'Code can make exactly one of these changes. Pick the one that belongs '
  + 'to this name and business, and say why in one sentence.\n'
  + `${offered.map((o) => `${o.id}: ${o.what}`).join('\n')}\n`
  + 'Reply with JSON only: {"choice":"<id>","why":"..."}'
  + (notes.length ? `\nRefused so far:\n${notes.join('\n')}` : '');

const jsonOf = (text) => {
  try { return JSON.parse(/\{[\s\S]*\}/.exec(text)[0]); }
  catch { return null; }
};

class NoDrawing extends TriesSpent {}

/** The designer's next drawing that passes the craft gate, or null when
 * its tries are spent. `run` holds the name, the offer and the notes. */
async function drawing(run) {
  const { name, face, about, symbol, ask, offered, notes } = run;
  while (run.bad < TRIES) {
    const got = jsonOf(await ask(taskOf(name, about, offered, notes, symbol),
      { symbol }));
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
 * more, and the judge who asked reads that drawing before the talk ends. */
const ruledDraw = ({ run, next, now, look, save }) => checked(
  onNewWork(() => now()?.made.svg, async (order) => {
    run.notes.push(`The manager ruled: ${order}`);
    run.bad = TRIES - 1;
    await next();
    return now().change.why;
  }, { free: true }), (t) => askerCheck(t,
    async () => JSON.stringify(await look()), { drawing: now().change }, save));

/** The judge's talk with the designer over the drawn name. */
async function judged(run, { judge, talks, save, up }) {
  const { name, face, symbol, notes } = run;
  const base = `lettering/${face}/${name}`;
  let now = null;
  const next = async () => {
    const made = await drawing(run);
    if (!made) throw new NoDrawing();
    now = made;
  };
  const talk0 = () => latestTalk(talks, base);
  const look = async () => {
    const verdict = await judge({ name, svg: now.made.svg,
      change: now.change, symbol });
    const settled = verdict?.ok === true;
    // the judge's reasons, else its whole reply: never a line of ours
    const why = (verdict?.reasons ?? []).join('; ') || verdict?.said;
    if (!settled) notes.push(`${now.pick.id}: ${why}`);
    return { settled, words: why };
  };
  // a talk left answered is read on the version drawn now
  if (latestTalk(talks, base)?.state !== 'open') await next();
  const talk = await judgeTalk(talks, { base, channel: 'lettering-judge',
    opener: 'creative-director', answerer: 'graphic-designer',
    material: () => now?.made.svg ?? 'No drawing was made in this run.',
    about: `The name "${name}" drawn as lettering was handed over.`,
    event: 'opener',
    look, save,
    up: up && { ...up, act: ruledDraw({ run, next, now: () => now, look,
      save }) },
    remake: async () => {
      await next();
      return now.change.why;
    } });
  return { talk, now };
}

/** { ok, lettering, change } or { ok: false, faults }. `judge` sees the
 * drawn master beside the symbol and answers { ok, reasons, said }; `up` is
 * the ruling's seats and `talks` where the talk is kept. */
export async function letterName({ name, face, about, symbol, ask, judge,
  talks = [], save, up }) {
  if (!FACES[face]) return { ok: false, faults: [`no such face: ${face}`] };
  const offered = options(face, name, { symbol });
  if (!offered.length) {
    return { ok: false, faults: [`no change fits "${name}" in ${face}`] };
  }
  const notes = [];
  const run = { name, face, about, symbol, ask, offered, notes, bad: 0 };
  let got;
  try {
    got = await judged(run, { judge, talks, save, up });
  } catch (e) {
    if (!(e instanceof NoDrawing)) throw e;
    return { ok: false, faults: [...notes, ...talkProblems(talks)] };
  }
  const { talk, now } = got;
  const open = talkProblems([talk]);
  if (open.length || (ruledStop(talk) && !ruledMet(talk))) {
    return { ok: false, faults: [...notes, ...open] };
  }
  const { svg, ...lettering } = now.made;
  return { ok: true, lettering, change: now.change };
}
