// A client's change to one route (LEDGER 4rq, 4rl): the agent adjusts
// that route only, from their words, under the same checks as a made one.
import { ROUNDS } from './logo-rounds.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { FONTS, LAYOUTS, one as routeOne } from './logo-routes.mjs';
import { lettered, namesOf } from './lettering-route.mjs';
import { newIdea, redesigner, shownRoute, SYMBOL_CHANGE } from
  './logo-symbol-redesign.mjs';
import { lowerSpec, onlyPantone, pantoneProblems } from
  './logo-pantone.mjs';

const routeIn = (text) => {
  try {
    const r = JSON.parse(/\{[\s\S]*\}/.exec(text)[0]).route;
    return r && typeof r === 'object' ? r : null;
  } catch { return null; }
};

/** The agent adjusts the one route in question from the client's words
 * (LEDGER 4rq, 4rl): same checks as a made route, one route only. */
export async function adjustRoute(st, ask, file, said, symbols) {
  if (said?.length) st.save(file, said.join('\n'));
  const words = fs.readFileSync(path.join(st.dir, file), 'utf8');
  const pick = st.get('pick.json', null) ?? st.get('target.json');
  const all = st.get('sets.json', []).flatMap((s) => s.routes);
  const base = all.find((r) => r.id === pick.concept);
  const o = st.get('overrides.json', {});
  const now = { ...base, ...(o[base.id] ?? {}) };
  const sector = st.get('sheet.json').sector;
  const shown = JSON.stringify(shownRoute(strip(now)));
  const task = `Current route:\n${shown}\n\nClient `
    + `feedback:\n${words}\n\nAdjust THIS ONE route to answer the `
    + 'feedback. Keep the mark (same id). Faces: '
    + `${FONTS.join(', ')}. Layouts: ${LAYOUTS.join(', ')}. Palette `
    + 'values are #rrggbb. Reply with JSON: {"route":{...same fields}}.'
    + (now.symbol ? SYMBOL_CHANGE : '');
  const redesign = redesigner({ symbols, sector, routes: all.map((r) =>
    ({ ...r, ...(o[r.id] ?? {}) })), base: base.id });
  let notes = [];
  for (let n = 0; n < ROUNDS.words; n++) {
    const more = notes.length ? `\nFix these problems:\n${notes.join('\n')}`
      : '';
    const route = routeIn(await ask(task + more));
    // the mark and its symbol stay: paths from an agent are not taken
    const next = { ...now, ...route, mark: now.mark, symbol: now.symbol };
    next.spec = lowerSpec(next.spec);
    notes = route ? routeOne(next, 0, sector)
      : ['the reply holds no route as JSON'];
    // a changed route is asked for its colours' references again
    if (route && !notes.length) notes = pantoneProblems(next);
    if (notes.length === 0 || (n > 0 && onlyPantone(notes))) {
      const idea = newIdea(route, now);
      if (idea) {
        const made = await redesign(idea);
        notes = made.ok ? [] : made.faults;
        // a symbol is redesigned once a change: a failure ends it
        if (!made.ok) break;
        next.symbol = made.symbol;
      }
      // a new face needs the name drawn again (5bd)
      if (next.symbol && next.font !== now.font) {
        const drawn = await lettered(next, namesOf(st.get('sheet.json')),
          { letter: symbols?.letter, about: next.symbol.idea.says });
        if (!drawn.ok) { notes = drawn.faults; continue; }
        next.lettering = drawn.route.lettering;
      }
      st.put('overrides.json', { ...o, [base.id]: strip(next) });
      return { ok: true };
    }
  }
  return { ok: false, code: 'failed', message: notes.join('; ') };
}
const strip = ({ svg: _s, id: _i, ...r }) => r;
