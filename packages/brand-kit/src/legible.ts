// Legibility at the smallest stated size, in pixels: the width of
// strokes and of counters (gaps) measured on a supersampled mask.
import { type Cmd } from "./geometry";
import { coverage } from "./raster";
import type { Check } from "./checks";

const SS = 8, MIN_STROKE = 1, MIN_COUNTER = 1;

function runs(mask: Uint8Array, w: number, h: number) {
  const ink: number[] = [], gap: number[] = [];
  const scan = (n: number, m: number, at: (a: number, b: number) => number) =>
    {
      for (let a = 0; a < n; a++) {
        let b = 0, prev = -1, start = 0, seenInk = false, gapStart = -1;
        while (b <= m) {
          const v = b < m ? at(a, b) : 0;
          if (v !== prev) {
            if (prev === 1) { ink.push((b - start) / SS); gapStart = b; }
            if (prev === 0 && seenInk && v === 1 && gapStart >= 0) {
              gap.push((b - gapStart) / SS);
            }
            if (v === 1) seenInk = true;
            start = b; prev = v;
          }
          b++;
        }
      }
    };
  scan(h, w, (y, x) => mask[y * w + x]!);
  scan(w, h, (x, y) => mask[y * w + x]!);
  return { ink, gap };
}

const p10 = (v: number[]) => v.length === 0 ? Infinity :
  [...v].sort((a, b) => a - b)[Math.floor(v.length * 0.1)]!;

export function widthsAt(cmds: Cmd[], vw: number, vh: number,
  px: number) {
  const w = Math.max(1, Math.round(px * SS));
  const h = Math.max(1, Math.round((px * vh * SS) / vw));
  const cov = coverage(cmds, vw, vh, w, h);
  const mask = new Uint8Array(w * h);
  cov.forEach((c, i) => { mask[i] = c >= 0.5 ? 1 : 0; });
  const r = runs(mask, w, h);
  return { stroke: r.ink.length ? p10(r.ink) : 0, counter: p10(r.gap) };
}

export function legibleCheck(name: string, cmds: Cmd[], vw: number,
  vh: number, px: number): Check {
  const m = widthsAt(cmds, vw, vh, px), bad: string[] = [];
  const at = `${name} at ${px}px wide`;
  if (m.stroke < MIN_STROKE) bad.push(`${at}: strokes ${m.stroke.toFixed(2)}` +
    `px, needs ${MIN_STROKE}px`);
  if (m.counter < MIN_COUNTER) bad.push(`${at}: counters ` +
    `${m.counter.toFixed(2)}px, needs ${MIN_COUNTER}px`);
  const good = [`${at}: strokes ${m.stroke.toFixed(2)}px, counters ` +
    `${Number.isFinite(m.counter) ? m.counter.toFixed(2) : "none"}px`];
  return { name: "legible-at-smallest-size", ok: bad.length === 0,
    detail: bad.length ? bad : good };
}
