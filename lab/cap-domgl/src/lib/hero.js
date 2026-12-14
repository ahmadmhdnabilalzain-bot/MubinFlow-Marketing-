import { tween, lerp } from './tween.js';
import { screenRect } from './sync.js';

// 10% overscan so the pointer tilt never reveals a plane edge
const heroRect = (vw, vh) => {
  const r = screenRect(vw, vh);
  return { ...r, w: vw * 1.1, h: vh * 1.1 };
};

// Click transition: one plane leaves the grid and becomes the hero.
// Its rect is interpolated toward the viewport while an arc (sin) adds
// depth and a turn mid-flight; the end state is exactly full screen.
export function createHero(ctx) {
  const { tiles, scroll, viewport, heroEl } = ctx;
  let open = null;

  const fly = (tile, from, to, dir) => tween(dir > 0 ? 1100 : 800, (e) => {
    const arc = Math.sin(Math.PI * e);
    tile.override = () => ({
      x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e),
      w: lerp(from.w, to.w, e), h: lerp(from.h, to.h, e), visible: true,
    });
    tile.z = arc * 220;
    tile.rotY = arc * 0.45;
    tile.radius = lerp(14, 0, e);
    tiles.forEach((o) => {
      if (o !== tile) o.alpha = dir > 0 ? 1 - e : e;
    });
  });

  const openHero = async (tile, rect) => {
    if (open) return;
    open = tile;
    scroll.lock();
    await fly(tile, rect, heroRect(...viewport()), 1);
    heroEl.hidden = false;
    heroEl.dataset.state = 'open';
    heroEl.focus({ preventScroll: true });
    tile.hero = true;
  };

  const closeHero = async () => {
    if (!open) return;
    const tile = open;
    heroEl.dataset.state = 'closing';
    tile.hero = false;
    const back = tile.el.getBoundingClientRect();
    const [vw, vh] = viewport();
    const to = { x: back.left + back.width / 2 - vw / 2,
      y: -(back.top + back.height / 2 - vh / 2), w: back.width,
      h: back.height };
    await fly(tile, heroRect(vw, vh), to, -1);
    tile.override = null; tile.rotY = 0; tile.z = 0;
    tiles.forEach((o) => { o.alpha = 1; });
    heroEl.hidden = true;
    open = null;
    scroll.unlock();
  };

  // pointer tilt on the settled hero: depth without a 3D model
  const tilt = (e) => {
    if (!open || !open.hero) return;
    const [vw, vh] = viewport();
    open.rotY = ((e.clientX / vw) - 0.5) * 0.12;
    open.rotX = ((e.clientY / vh) - 0.5) * 0.08;
  };
  addEventListener('pointermove', tilt);
  return { openHero, closeHero, isOpen: () => !!open };
}
