// The form of a page design (LEDGER 4yk): what one must hold, and why a
// file is refused. A design is a starting point the agents choose and
// change; it is never shown to a client as a template.
import { LEAVES_IDS } from './trades.mjs';
import { cssFaults } from '../css-guard.mjs';
import { slotFaults } from '../slots.mjs';
import { ADAPTERS } from '../../web-runtime/registry.mjs';

export const DIRECTIONS = ['precision', 'editorial', 'cinematic'];
export const HEROES = ['stage', 'split', 'type'];
const TEXT = ['id', 'trade', 'name', 'idea', 'why', 'not', 'css'];
const ARABIC = /[\u0600-\u06FF]/;
const mark = (t) => /^(- |### |)/.exec(t)[1];

const wordFaults = (d) => {
  const out = [];
  const all = [['lead', d.lead], ...d.sections.map((s, i) => [`#${i}`, s])];
  for (const [at, w] of all) {
    if (!w.en?.length || w.en.length !== w.ar?.length) {
      out.push(`${at}: en and ar differ`);
    } else if (w.en.some((t, i) => mark(t) !== mark(w.ar[i]))) {
      out.push(`${at}: en and ar differ in shape`);
    } else if (!w.ar.every((t) => ARABIC.test(t))) {
      out.push(`${at}: ar is not Arabic`);
    }
  }
  return out;
};

const sceneFaults = (d) => {
  if (d.scene && !ADAPTERS[d.scene.block]) {
    return [`scene: no block "${d.scene.block}"`];
  }
  // the page's one pause control comes with the block runtime
  return /\binfinite\b/.test(d.css) && !d.scene
    ? ['css: endless motion needs a scene block, for the pause'] : [];
};

const shapeFaults = (d) => [
  !LEAVES_IDS.has(d.trade) && `no trade "${d.trade}"`,
  !DIRECTIONS.includes(d.direction) && 'direction',
  !HEROES.includes(d.hero) && 'hero',
  !['dark', 'light'].includes(d.ground) && 'ground',
  !(d.palette?.length >= 2) && 'palette',
  !(d.sections?.length >= 3) && 'fewer than three sections',
  !d.cta?.en && 'no call to action',
].filter(Boolean);

/** Why this design cannot be used; [] when it can. */
export function designFaults(d) {
  const none = TEXT.filter((k) => !d[k]?.trim?.()).map((k) => `no ${k}`);
  if (none.length) return none;
  const shape = shapeFaults(d);
  if (shape.length) return shape;
  const out = [...wordFaults(d), ...sceneFaults(d), ...cssFaults(d.css)];
  for (const s of d.sections) {
    if (s.html) out.push(...slotFaults(s.html, false));
  }
  if (/animation|transition/.test(d.css)
    && !/prefers-reduced-motion/.test(d.css)) {
    out.push('css: motion not under prefers-reduced-motion');
  }
  return out;
}
