// One document for the whole visit: the world is built once, the
// router swaps only <main>, and the camera flies between stations
// while the words leave and arrive.
import { createScene } from './scene.js';
import { routeForPath } from './config.js';
import { announce, markCurrent } from './a11y.js';
import { enter, leave } from './motion.js';
import { magnetise } from './magnet.js';
import { createRouter } from './router.js';
import { jump, smooth } from './smooth.js';

const scene = createScene(document.getElementById('scene'),
  { route: routeForPath(location.pathname) });
document.body.classList.toggle('no-gl', scene.tier === 'none');
magnetise(document.querySelectorAll('nav.menu a'));
smooth();
enter(document);

// The document never reloads, so keep one scroll offset per page.
// `here` is the page on screen: location already names the target
// during a back press.
history.scrollRestoration = 'manual';
const offsets = new Map();
let here = location.href;

createRouter({
  onStart(url) {
    offsets.set(here, scrollY);
    scene.setRoute(routeForPath(url.pathname));
  },
  onLeave: (from) => leave(from),
  onEnter(to) {
    enter(to);
    markCurrent(location.pathname, routeForPath);
  },
  onDone(url, popping) {
    here = url.href;
    markCurrent(url.pathname, routeForPath);
    announce(document.title);
    jump(popping ? (offsets.get(here) ?? 0) : 0);
  },
});
