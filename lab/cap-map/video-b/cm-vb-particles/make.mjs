// Builds the two proof compositions: a confetti burst and drifting
// dust, 90 frames each, over a plate picture.
import fs from 'node:fs';

const A = '../../../../packages/studio/assets';
const font = (id, lang, weight, file, scale) => ({ id, lang, weight,
  file: `${A}/fonts/${file}`, ...(scale ? { scale } : {}) });

const PARTICLES = {
  confetti: { kind: 'confetti', seed: 2026, count: 220, cap: 240,
    x: 0.5, y: 0.42, angle: 0, spread: 80, speed: 1.35, gravity: 1.7,
    drag: 0.8, size: 22, spin: 540, sway: 14, burst: 3, life: 78,
    color: '#f2c14e', accent: '#c8102e', tint: '#ffffff' },
  dust: { kind: 'dust', seed: 77, count: 140, cap: 240, x: 0.5, y: 0.5,
    area: 1.1, angle: 25, speed: 0.025, gravity: -0.012, drag: 0.25,
    size: 15, sway: 34, life: 90, loop: true, color: '#ffe3a3',
    accent: '#ffffff', tint: '#ffd27a' },
};

function comp(id) {
  return {
    title: `Particles proof ${id}`,
    canvas: { width: 1080, height: 1920, fps: 30, frames: 90 },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: [font('plex', 'en', 400, 'IBMPlexSans-Regular.woff2'),
      font('plex', 'en', 700, 'IBMPlexSans-Bold.woff2'),
      font('plex-ar', 'ar', 400, 'IBMPlexSansArabic-Regular.woff2', 1.17),
      font('plex-ar', 'ar', 700, 'IBMPlexSansArabic-Bold.woff2', 1.17)],
    sources: [{ id: 'scene', kind: 'photograph',
      path: `${A}/media/skyline.jpg` }],
    tracks: [
      { id: 'under', clips: [{ id: 'under', component: 'picture',
        from: 0, to: 89, layer: 0, props: { source: 'scene', push: 1.04 } }] },
      { id: 'fx', clips: [{ id: 'fx', component: 'particles',
        from: 0, to: 89, layer: 5, props: PARTICLES[id] }] },
    ],
    cues: [],
  };
}
for (const id of Object.keys(PARTICLES)) {
  fs.writeFileSync(`comp-${id}.json`, JSON.stringify(comp(id), null, 2));
}
