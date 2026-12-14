// Router variant: one document for the whole visit, so the world and
// the audio element are never touched by a navigation.
import { Core, Transition } from '@unseenco/taxi';
import { createScene } from '../shared/scene.js';
import { routeForPath } from '../shared/routes.js';
import { wireSound } from '../shared/audio.js';
import { startHud } from '../shared/hud.js';
import { markCurrent } from '../shared/a11y.js';
import { enter, leave } from '../shared/motion.js';
import { magnetise } from '../shared/magnet.js';
import { jump, smooth } from '../shared/smooth.js';

const audio = document.getElementById('bed');
const scene = createScene(document.getElementById('scene'),
  { route: routeForPath(location.pathname) });
wireSound(document.querySelector('.snd'), audio);
startHud(document.getElementById('hud'), scene, audio);
document.body.classList.toggle('no-gl', scene.tier === 'none');
magnetise(document.querySelectorAll('nav.menu a, .snd'));
smooth();
enter(document);

/** Words rise out, the next page's words rise in; the camera flies
 *  on its own clock (see NAVIGATE_OUT) so the two overlap. */
class Words extends Transition {
  async onLeave({ from, done }) {
    await leave(from);
    done();
  }

  onEnter({ to, done }) {
    enter(to);
    setTimeout(done, 350);
  }
}

// Back/forward: the document never reloads, so the browser restores
// nothing. Keep one scroll offset per URL; `here` is the page on screen
// (location already points at the target during a popstate).
history.scrollRestoration = 'manual';
const offsets = new Map();
let here = location.href;

const taxi = new Core({
  transitions: { default: Words },
  enableAccessibility: true,   // live region + focus on the new view
  enablePrefetch: 'hover',
});
taxi.on('NAVIGATE_OUT', ({ to }) => {
  offsets.set(here, scrollY);
  scene.setRoute(routeForPath(new URL(to.finalUrl, location.href).pathname));
});
taxi.on('NAVIGATE_IN', ({ to }) => {
  here = new URL(to.finalUrl, location.href).href;
  markCurrent(new URL(here).pathname, routeForPath);
  jump(taxi.isPopping ? (offsets.get(here) ?? 0) : 0);
});
