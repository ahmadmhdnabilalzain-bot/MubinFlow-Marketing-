// Live proof of rule 5ai on films already in the repository (made by the
// tools before this rule), one or more for each class, with the real
// measure. `node tools/live/frame-rate/existing.mjs`
import { measureRate } from '../../lib/frame-measure.mjs';

const AT = 'lab/cap-map/';
const FILMS = [
  ['cinematic', 'video-b/cm-vb-dialogue-shot/dialogue.mp4'],
  ['cinematic', 'video-b/cm-vb-puppet/out/figure.mp4'],
  ['animation', 'video-b/cm-vb-bar-race/race-en.mp4'],
  ['animation', 'video-b/cm-vb-diagram/flow-ar.mp4'],
  ['film', 'video-b/cm-vb-data-batch/out/omar-ajman.mp4'],
  ['film', 'video-b/cm-vb-track/out/pin-en.mp4'],
  ['animation', 'web-a/cap-shader-author/dubai-dunes-haze/loop.mp4'],
];
for (const [cls, file] of FILMS) {
  const v = await measureRate(cls, AT + file);
  console.log(JSON.stringify({ cls, file, ok: v.ok, written: v.writtenFps,
    slowestNew: v.slowestNewFps, spans: v.movingSpans,
    faults: v.faults.slice(0, 2) }));
}
