// The text blocks: each works on the mount's own words.
import { mountTextCycle } from '@rt/fx/text-cycle';
import { mountTextGl } from '@rt/fx/text-gl';
import { markPhrase, trueFocus } from '@rt/fx/text-marks';
import { mountFlapBoard, mountRotator } from '@rt/fx/text-swap';
import type { Adapter } from '../core';
import { textOf } from './util';

export const textCycle: Adapter = (host, p, env) => {
  const r = mountTextCycle(host, env, { kind: 'scramble',
    duration: p.duration, order: p.order });
  return { dispose: () => r.cancel() };
};

export const textGl: Adapter = (host, p, env) => {
  const g = mountTextGl(host, env, { mode: p.mode, cell: p.cell,
    maxPoints: p.maxPoints });
  return g ? { dispose: g.dispose } : undefined;
};

/** The phrases to mark are the mount's <em> elements, as written. */
export const textMarks: Adapter = (host, p) => {
  if (p.mode === 'focus') {
    const f = trueFocus(host, { interval: p.interval, blur: p.blur });
    // it moves on a timer: the page's pause control is owed
    if (f.words.length > 1) host.setAttribute('data-mf-moves', '');
    return { dispose: () => { f.stop(); f.revert(); } };
  }
  const marks = Array.from(host.querySelectorAll('em')).map((e) =>
    markPhrase(host, textOf(e), { kind: p.kind, duration: p.duration }));
  return { dispose: () => marks.forEach((m) => m.revert()) };
};

/** The phrases are the mount's <li> or <span> children, as written. */
export const textSwap: Adapter = (host, p, env) => {
  const all = Array.from(host.querySelectorAll('li,span'));
  // a <span> inside an <li> is the same phrase, not a second one
  const rows = all.filter((r) => !all.some((o) => o !== r && o.contains(r)));
  const phrases = rows.map(textOf).filter(Boolean);
  if (!phrases.length) throw new Error('no phrases in the mount');
  host.textContent = '';
  const h = p.mode === 'flap' ? mountFlapBoard(host, phrases, env,
    { cols: p.cols, dwell: p.dwell })
    : mountRotator(host, phrases, env, { dwell: p.dwell });
  if (phrases.length > 1) host.setAttribute('data-mf-moves', '');
  return { dispose: h.dispose };
};
