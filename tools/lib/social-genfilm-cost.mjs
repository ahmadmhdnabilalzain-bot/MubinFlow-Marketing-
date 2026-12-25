// What a whole film costs at the tables in code: the made parts, the
// order's plate, the test take with its blocking, every shot and the
// voice. This is the figure any price check or ask shows; the parts alone
// are never it. Not in it: text-model calls, retries and retakes.
import { DEFAULT_MODEL } from './social-genfilm-models.mjs';
import { partsCost } from './social-genfilm-parts.mjs';
import { PRICE, PAIR_TAKE_USD, shotUsd, voiceUsd }
  from './social-genfilm-price.mjs';

const cents = (x) => Math.round(x * 100) / 100;

/** How many of each part the list asks the flow to draw. */
function partsOf(list) {
  if (!list?.shotList) return {};
  const rows = (x) => (Array.isArray(x) ? x : []);
  const sidesOf = (p) => new Set(list.shotList.filter((s) => s.place
    === p.name && s.side).map((s) => s.side)).size;
  return { cast: rows(list.cast).filter((c) => !c.real).length,
    sides: rows(list.places).reduce((a, p) => a + Math.max(1, sidesOf(p))
      - (p.client ? 1 : 0), 0),
    props: rows(list.props).filter((p) => !p.client && !p.room).length };
}

/** `shots`: the planned shots ({id, seconds, spoken, line}). Without a
 * prepared `list` every shot is taken to have blocking (the dearer). */
export function filmCost({ shots, list, size }) {
  const entry = (s) => list?.shotList?.find((e) => e.shot === s.id);
  const blocked = (e) => (e ? Boolean(e.blender?.clip) : true);
  const tested = list?.shotList?.find((e) => e.hardest)
    ?? list?.shotList?.find((e) => e.person) ?? list?.shotList?.[0];
  const lines = {
    parts: partsCost(partsOf(list)).pictures * PRICE.picture,
    plate: PRICE.picture,
    testTake: PAIR_TAKE_USD * (blocked(tested) ? 2 : 1),
    shots: shots.reduce((a, s) => a + shotUsd(entry(s)?.model ?? s.model
      ?? DEFAULT_MODEL, s.seconds, blocked(entry(s)), size), 0),
    voice: shots.reduce((a, s) => a + (s.spoken ? voiceUsd(s.line) : 0),
      0) };
  const usd = cents(Object.values(lines).reduce((a, x) => a + x, 0));
  return { usd, lines: Object.fromEntries(Object.entries(lines)
    .map(([k, v]) => [k, cents(v)])) };
}
