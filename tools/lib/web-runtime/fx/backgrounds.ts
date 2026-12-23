// bg-liquid and bg-retro: a drawn background behind the mount's words.
// Metal paint is the one liquid that needs a mask: the mount's own words,
// set on a canvas, so no file is asked of the order.
import { mountBgLiquid, maskFromWord } from '@rt/fx/bg-liquid';
import { mountBgRetro } from '@rt/fx/bg-retro';
import type { Adapter } from '../core';
import { readOnly, textOf } from './util';

const behind = (cv: HTMLCanvasElement) => Object.assign(cv.style,
  { zIndex: '-1', pointerEvents: 'none' });
const ARABIC = /[\u0600-\u06FF]/;
const LATIN = "700 100px 'Inter Display', Inter, sans-serif";
const BOTH = "700 100px 'Inter Display', Inter, 'Noto Sans Arabic', "
  + "'Segoe UI', Tahoma, sans-serif";

export const bgLiquid: Adapter = (host, p, env) => {
  if (p.kind !== 'metal') {
    const h = mountBgLiquid(host, env, { kind: p.kind, seed: p.seed });
    behind(h.canvas);
    return { dispose: h.stop };
  }
  const words = textOf(host);
  if (!words) throw new Error('metal paint needs the mount to hold words');
  // The mask has the host's own shape, so the words are not stretched.
  const cw = Math.max(1, host.clientWidth), ch = Math.max(1, host.clientHeight);
  const k = 480 / Math.max(cw, ch);
  const mask = maskFromWord(words, Math.max(64, Math.round(cw * k)),
    Math.max(64, Math.round(ch * k)), ARABIC.test(words) ? BOTH : LATIN,
    host.ownerDocument);
  // The paint is the words now; a screen reader still reads the page's own.
  // Taken before the canvas joins, so only the words are put out of sight.
  const back = readOnly(host);
  const h = mountBgLiquid(host, env, { kind: 'metal', mask });
  behind(h.canvas);
  return { dispose() { h.stop(); back(); } };
};

// A glyph is wider than a dither cell: the order's default cell of 3
// would draw dust, so glyph columns start from the library's own size.
export const bgRetro: Adapter = (host, p, env) => {
  const cell = p.kind === 'glyphs' && p.cell < 8 ? undefined : p.cell;
  const h = mountBgRetro(host, env, { kind: p.kind,
    intensity: p.intensity, ...(cell ? { cell } : {}) });
  if (!h) return; // no WebGL2 or a data saver: the CSS gradient stays
  behind(h.canvas);
  return { dispose: h.dispose };
};
