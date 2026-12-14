// The brand mark and the clip paths derived from it. One source of
// geometry: the arch, the sun, the bite. Components never hand-draw.
export const MARK = `
<svg class="mark" viewBox="0 0 48 56" aria-hidden="true">
  <path d="M4 56V24a20 20 0 0 1 40 0v32z" fill="currentColor"/>
  <circle cx="24" cy="30" r="7" fill="var(--paper)"/>
</svg>`;

// Clip paths in objectBoundingBox units so they scale to any box.
export const CLIPS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <clipPath id="clip-bite" clipPathUnits="objectBoundingBox">
      <path d="M0 .1A.1 .1 0 0 1 .1 0H.9A.1 .1 0 0 1 1 .1V1H.62
        a.12 .12 0 0 0 -.24 0H0z"/>
    </clipPath>
    <clipPath id="clip-pebble" clipPathUnits="objectBoundingBox">
      <path d="M.5 0C.8 0 1 .2 1 .5S.8 1 .5 1 0 .8 0 .5.2 0 .5 0z
        M.5 0"/>
    </clipPath>
    <clipPath id="clip-arch-n" clipPathUnits="objectBoundingBox">
      <path d="M0 1V.5A.5 .5 0 0 1 1 .5V1z"/>
    </clipPath>
  </defs>
</svg>`;

export function mountMark() {
  document.body.insertAdjacentHTML('afterbegin', CLIPS);
  document.querySelectorAll('[data-mark]').forEach((el) => {
    el.insertAdjacentHTML('afterbegin', MARK);
  });
}
