// Boot: choose a path by device, never leave an empty frame.
import { tier } from './tier.js';
import { PLATES } from './config.js';

const t = tier();
const poster = document.querySelector('.poster');
poster.replaceChildren(...PLATES.map((p) => {
  const img = new Image();
  img.src = `${import.meta.env.BASE_URL}art/${p.name}.webp`;
  img.alt = '';
  return img;
}));

if (!t.calm) {
  const travel = document.getElementById('travel');
  const lamp = document.getElementById('lamp');
  import('./stage.js').then((m) =>
    m.startStage(document.getElementById('depth'), travel, t));
  import('./light.js').then((m) =>
    m.startLight(document.getElementById('light'), lamp, t));
} else {
  document.documentElement.dataset.calm = 'true';
}
