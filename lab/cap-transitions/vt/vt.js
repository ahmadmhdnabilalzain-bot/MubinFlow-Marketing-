// Cross-document variant: every page boots its own scene, so we carry
// the scene clock and previous route across in sessionStorage and let
// the camera glide from the old pose to the new one.
import { createScene } from '../shared/scene.js';
import { ROUTES, routeForPath } from '../shared/routes.js';
import { wireSound } from '../shared/audio.js';
import { startHud } from '../shared/hud.js';
import { enter } from '../shared/motion.js';
import { magnetise } from '../shared/magnet.js';
import { smooth } from '../shared/smooth.js';

const KEY = 'cap-vt';
const read = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) ?? {};
  } catch { return {}; }
};
const prev = read();
const route = routeForPath(location.pathname);
const from = ROUTES.find((r) => r.key === prev.route) ?? route;

const audio = document.getElementById('bed');
const scene = createScene(document.getElementById('scene'),
  { route: from, resumeAt: prev.t ?? 0 });
scene.setRoute(route);
wireSound(document.querySelector('.snd'), audio);
startHud(document.getElementById('hud'), scene, audio);
document.body.classList.toggle('no-gl', scene.tier === 'none');
magnetise(document.querySelectorAll('nav.menu a, .snd'));
smooth();
enter(document);

// Audio cannot survive a document swap: resume it where it stopped.
if (prev.playing) {
  audio.currentTime = prev.at ?? 0;
  audio.play().catch(() => {});
}

function save() {
  const state = { t: scene.time(), route: route.key,
    playing: !audio.paused, at: audio.currentTime };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* private mode */ }
}
addEventListener('pageswap', save);
addEventListener('pagehide', save);
