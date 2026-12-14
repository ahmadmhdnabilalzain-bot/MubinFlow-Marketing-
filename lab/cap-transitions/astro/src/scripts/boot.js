// Runs once per visit (module scripts are not re-run by ClientRouter);
// the per-page work hangs off the router's own lifecycle events.
import { createScene } from '../../../shared/scene.js';
import { routeForPath } from '../../../shared/routes.js';
import { wireSound } from '../../../shared/audio.js';
import { startHud } from '../../../shared/hud.js';
import { markCurrent, resetFocus } from '../../../shared/a11y.js';
import { enter } from '../../../shared/motion.js';
import { magnetise } from '../../../shared/magnet.js';
import { smooth } from '../../../shared/smooth.js';

const here = () => routeForPath(location.pathname);
const canvas = document.getElementById('scene');
const audio = document.getElementById('bed');
const scene = createScene(canvas, { route: here() });
wireSound(document.querySelector('.snd'), audio);
startHud(document.getElementById('hud'), scene, audio);
document.body.classList.toggle('no-gl', scene.tier === 'none');
magnetise(document.querySelectorAll('nav.menu a, .snd'));
smooth();

// Start the camera as soon as the target is known, not after the swap.
document.addEventListener('astro:before-preparation', (e) => {
  scene.setRoute(routeForPath(e.to.pathname));
});

// After the swap, the new document is in place and persisted nodes
// have been moved over: update the scene and the nav, move focus.
document.addEventListener('astro:after-swap', () => {
  // The swap drops html classes: hide words again until enter() runs.
  document.documentElement.classList.add('js');
  document.body.classList.toggle('no-gl', scene.tier === 'none');
});
let first = true;
document.addEventListener('astro:page-load', () => {
  scene.setRoute(here());
  enter(document);
  markCurrent(location.pathname, routeForPath);
  // Astro announces the title itself but leaves focus where it was.
  if (!first) resetFocus();
  first = false;
});
