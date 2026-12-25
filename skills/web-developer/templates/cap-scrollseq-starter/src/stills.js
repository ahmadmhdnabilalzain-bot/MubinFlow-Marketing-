// Reduced-motion path: three chosen stills with their copy, no pin,
// no scrub, no frame download at all.
import { BEATS } from './beats.js';

// Previews and staging serve the page from a sub-folder, not the root.
const SEQ = `${import.meta.env.BASE_URL}seq/still`;
const PICKS = [[0, 0], [100, 2], [149, 3]]; // [still id, beat index]

export function mountStills(root) {
  root.innerHTML = PICKS.map(([id, b]) => `
    <figure class="still">
      <picture>
        <source media="(max-width: 699px)"
          srcset="${SEQ}/phone-${id}.webp">
        <img src="${SEQ}/desk-${id}.webp" width="1920" height="1080"
          alt="${BEATS[b].h}" loading="${id ? 'lazy' : 'eager'}">
      </picture>
      <figcaption><h2>${BEATS[b].h}</h2><p>${BEATS[b].p}</p></figcaption>
    </figure>`).join('');
}
