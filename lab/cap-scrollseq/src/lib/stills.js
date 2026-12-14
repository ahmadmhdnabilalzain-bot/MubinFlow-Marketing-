// Reduced-motion path: three chosen stills with their copy, no pin,
// no scrub, no frame download at all.
import { BEATS } from './beats.js';

const PICKS = [[0, 0], [100, 2], [149, 3]]; // [still id, beat index]

export function mountStills(root) {
  root.innerHTML = PICKS.map(([id, b]) => `
    <figure class="still">
      <picture>
        <source media="(max-width: 699px)"
          srcset="/seq/still/phone-${id}.webp">
        <img src="/seq/still/desk-${id}.webp" width="1440" height="900"
          alt="${BEATS[b].h}" loading="${id ? 'lazy' : 'eager'}">
      </picture>
      <figcaption><h2>${BEATS[b].h}</h2><p>${BEATS[b].p}</p></figcaption>
    </figure>`).join('');
}
