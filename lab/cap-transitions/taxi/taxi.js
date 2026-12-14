// Router variant: one document for the whole visit, so the canvas and
// the audio element are never touched by a navigation.
import { Core, Transition } from '@unseenco/taxi';
import { animate } from 'motion';
import { createScene } from '../shared/scene.js';
import { routeForPath } from '../shared/routes.js';
import { wireSound } from '../shared/audio.js';
import { startHud } from '../shared/hud.js';
import { markCurrent } from '../shared/a11y.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = [0.2, 0.7, 0.1, 1];
const audio = document.getElementById('bed');
const scene = createScene(document.getElementById('scene'),
  { route: routeForPath(location.pathname) });
wireSound(document.querySelector('.snd'), audio);
startHud(document.getElementById('hud'), scene, audio);
document.body.classList.toggle('no-gl', scene.tier === 'none');

const curtain = document.createElement('div');
curtain.className = 'curtain';
curtain.setAttribute('aria-hidden', 'true');
document.body.append(curtain);

/** Leave: content lifts away while a curtain rises. Enter: it drops. */
class Curtain extends Transition {
  async onLeave({ from, trigger, done }) {
    if (reduce) return done();
    const next = trigger?.href
      ? routeForPath(new URL(trigger.href).pathname) : null;
    curtain.style.background = next?.palette[0] ?? '#f4f5fa';
    await Promise.all([
      animate(from, { opacity: 0, y: -30 }, { duration: 0.3, ease }).finished,
      animate(curtain, { y: ['101%', '0%'] }, { duration: 0.5, ease }).finished,
    ]);
    done();
  }

  async onEnter({ to, done }) {
    if (reduce) return done();
    animate(to, { opacity: [0, 1], y: [40, 0] }, { duration: 0.6, ease });
    await animate(curtain, { y: ['0%', '-101%'] },
      { duration: 0.55, ease }).finished;
    done();
  }
}

// Back/forward: the document never reloads, so the browser restores
// nothing. Keep one scroll offset per URL; `here` is the page on screen
// (location already points at the target during a popstate).
history.scrollRestoration = 'manual';
const offsets = new Map();
let here = location.href;

const taxi = new Core({
  transitions: { default: Curtain },
  enableAccessibility: true,   // live region + focus on the new view
  enablePrefetch: 'hover',
});
taxi.on('NAVIGATE_OUT', () => offsets.set(here, scrollY));
taxi.on('NAVIGATE_IN', ({ to }) => {
  here = new URL(to.finalUrl, location.href).href;
  const route = routeForPath(new URL(here).pathname);
  scene.setRoute(route);
  markCurrent(new URL(here).pathname, routeForPath);
  scrollTo(0, taxi.isPopping ? (offsets.get(here) ?? 0) : 0);
});
