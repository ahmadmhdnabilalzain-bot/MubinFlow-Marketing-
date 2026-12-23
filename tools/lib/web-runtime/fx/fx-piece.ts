// fx-piece: a live 3D piece behind the mount. The card pieces carry the
// mount's own pictures as one atlas (4 by 3 cells, cycled). Reduced
// motion, no WebGL and a low-power hint draw a flat ground in the first
// colour, never a gradient; a slow frame loop gives up the same way.
import { buildPreset, type PresetName } from '@src/site-shaders/src/presets';
import { makeDrawer } from '@src/site-shaders/src/gl';
import { FrameBudget } from '@src/site-shaders/src/budget';
import { choose, readHints } from '@src/site-shaders/src/fallback';
import type { Adapter } from '../core';

const CELL = 384;

function atlasOf(imgs: HTMLImageElement[]): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = CELL * 4; cv.height = CELL * 3;
  const g = cv.getContext('2d')!;
  for (let k = 0; k < 12; k++) {
    const im = imgs[k % imgs.length]!;
    const s = Math.max(CELL / im.naturalWidth, CELL / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    g.save(); g.beginPath();
    g.rect((k % 4) * CELL, Math.floor(k / 4) * CELL, CELL, CELL); g.clip();
    g.drawImage(im, (k % 4) * CELL + (CELL - w) / 2,
      Math.floor(k / 4) * CELL + (CELL - h) / 2, w, h);
    g.restore();
  }
  return cv;
}

const decoded = (im: HTMLImageElement): Promise<void> => im.complete
  && im.naturalWidth ? Promise.resolve()
  : new Promise((ok, no) => { im.onload = () => ok(); im.onerror = no; });

const flat = (host: HTMLElement, colour: string): void => {
  host.style.background = colour;
};

export const fxPiece: Adapter = async (host, p, env) => {
  const cols: string[] = p.colours;
  const imgs = Array.from(host.querySelectorAll('img'));
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl') as WebGLRenderingContext | null;
  const h = readHints(window as never, gl !== null);
  const why = choose({ ...h, reducedMotion: env.reducedMotion });
  if (why.mode === 'static' || !gl) { flat(host, cols[0]!); return; }
  const stage = document.createElement('div');
  stage.setAttribute('aria-hidden', 'true');
  stage.style.cssText = 'position:absolute;inset:0;z-index:-1;'
    + 'pointer-events:none;overflow:hidden';
  cv.style.cssText = 'width:100%;height:100%;display:block';
  stage.append(cv); host.prepend(stage);
  const drawer = makeDrawer(gl, buildPreset(p.name as PresetName, cols));
  if (['tunnel', 'helix', 'tilt'].includes(p.name) && imgs.length) {
    await Promise.all(imgs.map(decoded));
    drawer.setAtlas(atlasOf(imgs));
    // the pictures stay in the page for readers; the canvas shows them
    for (const i of imgs) {
      i.style.cssText += ';position:absolute;width:1px;height:1px;'
        + 'overflow:hidden;clip-path:inset(50%)';
    }
  }
  const mouse: [number, number] = [0.5, 0.5], goal: [number, number] =
    [0.5, 0.5];
  const aim = (e: PointerEvent): void => {
    const r = host.getBoundingClientRect();
    goal[0] = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    goal[1] = 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  };
  host.addEventListener('pointermove', aim);
  const budget = new FrameBudget({ frameMs: 24 });
  let raf = 0, seen = true, done = false;
  const io = new IntersectionObserver((r) => {
    seen = r.some((x) => x.isIntersecting);
    if (seen && !raf && !done) raf = requestAnimationFrame(tick);
  });
  io.observe(host);
  const tick = (ms: number): void => {
    raf = 0;
    if (done || !seen || document.hidden) return;
    // sharp on a phone (two at most); resizing clears, so only on change
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(host.clientWidth * dpr);
    const h2 = Math.round(host.clientHeight * dpr);
    if (cv.width !== w || cv.height !== h2) { cv.width = w; cv.height = h2; }
    mouse[0] += (goal[0] - mouse[0]) * 0.12;
    mouse[1] += (goal[1] - mouse[1]) * 0.12;
    drawer.draw(ms / 1000, { mouse: [mouse[0], mouse[1]],
      scroll: window.scrollY / 320 });
    if (budget.frame(ms) === 'tripped') {
      stop(); flat(host, cols[0]!); return;
    }
    raf = requestAnimationFrame(tick);
  };
  const vis = (): void => {
    budget.setHidden(document.hidden);
    if (!document.hidden && !raf && !done) raf = requestAnimationFrame(tick);
  };
  const stop = (): void => {
    done = true; cancelAnimationFrame(raf); io.disconnect();
    host.removeEventListener('pointermove', aim);
    document.removeEventListener('visibilitychange', vis);
    stage.remove();
  };
  document.addEventListener('visibilitychange', vis);
  raf = requestAnimationFrame(tick);
  return { dispose: stop };
};
