// Rendered case of the made-layer components: pinned-label with a track
// made from a formula, the shape py/track.py stores, over the fixture's
// footage `scene`: an element in every frame, the label inside the safe
// zone, the same frame twice byte-identical.
import type { Case } from '../../family';

const track = JSON.stringify({ width: 1080, height: 1920, fps: 30,
  points: Array.from({ length: 60 }, (_, i) => [
    Math.round((300 + 6 * i) * 10) / 10,
    Math.round((900 + 40 * Math.sin(i / 12)) * 10) / 10]) });

// One rendered case only: the shared fixture holds 110 cases of 130
// frames (the studio's 14400-frame limit) and the other families use 109.
// The other three components are proven by tests/families/made and by the
// live order (docs/verification/cap-soc-3d.txt).
export const CASES: Case[] = [
  { name: 'pinned-label en', component: 'pinned-label', rest: 59,
    length: 60, start: true, props: { text: { text: 'Al Quoz',
      lang: 'en' }, source: 'scene', track } },
];
