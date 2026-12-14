// One document for the whole visit: the world is built once, Taxi
// swaps only the [data-taxi] wrapper, and the camera flies between
// stations while the words leave and arrive.
import { Core, Transition } from '@unseenco/taxi';
import { createScene } from './scene.js';
import { routeForPath } from './config.js';
import { markCurrent } from './a11y.js';
import { enter, leave } from './motion.js';
import { magnetise } from './magnet.js';
import { jump, smooth } from './smooth.js';

const scene = createScene(document.getElementById('scene'),
  { route: routeForPath(location.pathname) });
document.body.classList.toggle('no-gl', scene.tier === 'none');
magnetise(document.querySelectorAll('nav.menu a'));
smooth();
enter(document);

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

// The document never reloads, so keep one scroll offset per page.
// `here` is the page on screen: location already names the target
// during a back press.
history.scrollRestoration = 'manual';
const offsets = new Map();
let here = location.href;

const taxi = new Core({
  transitions: { default: Words },
  enableAccessibility: true,  // announces the title, moves focus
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
