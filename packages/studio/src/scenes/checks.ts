// Checks of a scene before it is captured: that the same moment gives
// the same pixels, and that marked text is not cut by the canvas edge.
import { diffPngs } from './diff';
import { fault, sec } from './fault';
import type { PageState, Session } from './session';
import type { SceneRefusal } from './types';

/** Share of differing pixels above which a moment is "not pure". */
const IMPURE = 0.0002;

/** Seeks t, then a far moment, then t again, and compares the shots.
 * A scene running on a clock shows two different frames. */
export async function checkPure(
  s: Session, p: PageState, t: number, away: number,
): Promise<void> {
  const a = await s.shot(p, t);
  await s.seek(p, away);
  const b = await s.shot(p, t);
  const d = await diffPngs(a, b);
  if (d.share > IMPURE || d.max > 64) {
    throw fault({ code: 'not-pure', at: t, message: `seek(${t.toFixed(2)})`
      + ` gave different pixels on two visits (${sec(t)}: `
      + `${(d.share * 100).toFixed(2)} per cent of pixels differ, mean `
      + `${d.mean.toFixed(2)} of 255): the scene is running on a clock, a `
      + 'timer, an animation left running or unseeded random' });
  }
}

interface Box {
  text: string;
  l: number;
  t: number;
  r: number;
  b: number;
}

/** Runs in the page: the box of each visible marked text. A hidden or
 * almost transparent one is null, so that indexes stay aligned. */
const INK = (): (Box | null)[] => [...document.querySelectorAll('[data-ink]')]
  .map((el) => {
    let o = 1;
    for (let n: Element | null = el; n; n = n.parentElement) {
      o *= Number(getComputedStyle(n).opacity);
    }
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (o < 0.05 || cs.visibility === 'hidden' || cs.display === 'none'
      || r.width < 1 || r.height < 1) return null;
    return { text: (el.textContent ?? '').trim().slice(0, 40),
      l: r.left, t: r.top, r: r.right, b: r.bottom };
  });

const still = (a: Box | null, b: Box | null): boolean => !a || !b
  || (Math.abs(a.l - b.l) < 1.5 && Math.abs(a.t - b.t) < 1.5
    && Math.abs(a.r - b.r) < 1.5 && Math.abs(a.b - b.b) < 1.5);

function cutBy(b: Box, w: number, h: number): [string, number] | null {
  const inside = b.r > 0 && b.b > 0 && b.l < w && b.t < h;
  const sides: [string, number][] = [['left', -b.l], ['right', b.r - w],
    ['top', -b.t], ['bottom', b.b - h]];
  const worst = sides.sort((x, y) => y[1] - x[1])[0] as [string, number];
  return inside && worst[1] > 1 ? worst : null;
}

/** Marked text cut by the canvas edge while it is at rest (the same
 * box at the moments either side). Text moving in or out is fine. */
export async function checkInk(
  s: Session, p: PageState, times: readonly number[],
): Promise<SceneRefusal[]> {
  const series: (Box | null)[][] = [];
  for (const t of times) {
    await s.seek(p, t);
    series.push(await p.page.evaluate(INK));
  }
  const found: SceneRefusal[] = [];
  const seen = new Set<string>();
  series.forEach((boxes, k) => boxes.forEach((b, i) => {
    if (!b || found.length >= 5 || seen.has(b.text)) return;
    const hit = cutBy(b, s.video.w, s.video.h);
    const rest = still(series[k - 1]?.[i] ?? null, b)
      && still(b, series[k + 1]?.[i] ?? null);
    if (!hit || !rest) return;
    seen.add(b.text);
    found.push({ code: 'ink-cut', at: times[k] as number,
      message: `text "${b.text}" is cut by the ${hit[0]} edge of the `
        + `canvas by ${Math.round(hit[1])} px at rest, at `
        + `${sec(times[k] as number)}` });
  }));
  return found;
}
