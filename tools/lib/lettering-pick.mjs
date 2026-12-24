// The designer seat picks the one change that belongs to the name; code
// performs it; the craft gate and then the judge must pass it. Anything
// unclear fails: no lettering, no lockup.
import { FACES, draw, options } from './lettering-draw.mjs';
import { letteringFaults } from './lettering-craft.mjs';
import { ROUNDS } from './logo-rounds.mjs';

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

/** { ok, lettering, change } or { ok: false, faults }. `judge` sees the
 * drawn master beside the symbol and answers { ok, reasons }. */
export async function letterName({ name, face, about, symbol, ask, judge }) {
  if (!FACES[face]) return { ok: false, faults: [`no such face: ${face}`] };
  const offered = options(face, name, { symbol });
  if (!offered.length) {
    return { ok: false, faults: [`no change fits "${name}" in ${face}`] };
  }
  const notes = [];
  for (let n = 0; n < TRIES; n++) {
    const got = jsonOf(await ask(taskOf(name, about, offered, notes, symbol),
      { symbol }));
    const pick = offered.find((o) => o.id === got?.choice);
    if (!pick || String(got.why ?? '').length < 12) {
      notes.push('that was not one of the ids with its reason');
      continue;
    }
    const made = draw(face, name, pick);
    const change = { letter: pick.letter, what: pick.what, why: got.why };
    const faults = await letteringFaults({ name, font: face,
      master: made.svg, changes: [change] });
    const verdict = faults.length ? { ok: false, reasons: faults }
      : await judge({ name, svg: made.svg, change, symbol });
    if (verdict?.ok === true) {
      const { svg, ...lettering } = made;
      return { ok: true, lettering, change };
    }
    const why = (verdict?.reasons ?? ['no verdict']).join('; ');
    notes.push(`${pick.id}: ${why}`);
  }
  return { ok: false, faults: notes };
}
