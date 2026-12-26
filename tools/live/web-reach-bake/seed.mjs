// The stand-in order of the bake live run (W-CAP-BUILD): the R2 order (a
// fictional UAE coffee roastery) with a concept that asks for bake
// blocks, and the order's own files: a short clip, a phone screen
// recording and a fragment shader. Nothing here is a client's.
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { seedOrder, standInPicture, STAND_IN }
  from '../web-assemble/seed.mjs';

export { standInPicture, STAND_IN };

const GROUPS = {
  a: 'The hero is a short clip of the roastery, the order\'s own file '
    + 'assets/source.mp4: place the block video-fx-clip (preset vhs, '
    + 'input assets/source.mp4), its mount holds a one-sentence caption '
    + 'of the clip. The subscription section shows the order\'s phone '
    + 'screen recording assets/recording.mp4 on a posed phone: place the '
    + 'block mockup-screen-clip (device phone-duo, recording '
    + 'assets/recording.mp4) with a one-sentence caption. The footer '
    + 'carries a developer hand-off: place the block embed-target '
    + '(target react, fragment assets/scene.frag) and let its mount '
    + 'hold a short sentence telling the client\'s developer what the '
    + 'files are. Each block holds its real text as the fallback.',
  b: 'The hero background is a slow sequence of two shader looks: place '
    + 'the block scene-sequence (looks jade-flute-glass-001 and '
    + 'ember-rays-011, join dissolve) with a one-sentence caption. The '
    + 'roast section sits on a shader written for this brand: place the '
    + 'block shader-author-loop with the brief "Warm copper light '
    + 'drifting over roasted coffee beans, slow and calm" and a one-'
    + 'sentence caption. Each block holds its real text as the '
    + 'fallback. The hero also shows the order\'s own picture '
    + 'assets/marsa-roasters-copper-coffee-bean.png as a plain <img> '
    + 'with its alt text.',
  c: 'The hero background is a slow sequence of two shader looks: place '
    + 'the block scene-sequence (looks jade-flute-glass-001 and '
    + 'ember-rays-011, join dissolve, shotSeconds 1, joinSeconds 0.3) '
    + 'with a one-sentence caption. It holds its real text as the '
    + 'fallback. The hero also shows the order\'s own picture '
    + 'assets/marsa-roasters-copper-coffee-bean.png as a plain <img> '
    + 'with its alt text.' };

/** The client's export answer, as a recorded brief holds it (a chat
 * intake holds it as the floor answer `exports`, tested apart; an order
 * on a chat intake also waits for the client's read-back, a seam of its
 * own that this run does not fake). */
export const EXPORT_ANSWER = 'WebM, 4K, 120 frames a second';
function exportAnswer(file) {
  const i = JSON.parse(fs.readFileSync(file, 'utf8'));
  i.exports = EXPORT_ANSWER;
  fs.writeFileSync(file, JSON.stringify(i));
}

// the flow's answer-block gate counts the paragraph under each heading
const WORDS = ' Under the h1 and under every h2 write one paragraph of '
  + 'exactly 45 to 55 words that answers the heading. Every spacing '
  + 'value is a multiple of 8 px (8, 16, 24, 32, 48).';
const FRAG = `#version 300 es
precision mediump float;
uniform vec2 u_res; uniform float u_t; uniform vec2 u_m;
out vec4 o;
void main(){ vec2 q=gl_FragCoord.xy/u_res;
  float w=.5+.5*sin(q.x*6.+u_t)+.25*sin(q.y*5.-u_t*2.);
  o=vec4(mix(vec3(.12,.1,.09),vec3(.79,.5,.23),clamp(w*.6,0.,1.)),1.); }
`;

const ff = (...a) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a]);
  if (r.status !== 0) throw new Error(String(r.stderr).slice(-300));
};

/** Writes the order folder and the order's own files; returns the order
 * file and the asset paths. `set` is "a" or "b". */
export function seedBake(out, set, picture) {
  const file = seedOrder(out);
  const cf = path.join(path.dirname(file), 'concept.json');
  const doc = JSON.parse(fs.readFileSync(cf, 'utf8'));
  doc.body.landingConcepts[0].heroTreatment = GROUPS[set] + WORDS;
  fs.writeFileSync(cf, JSON.stringify(doc));
  if (set === 'c') exportAnswer(path.join(path.dirname(file),
    'intake.json'));
  const dir = path.join(out, 'files');
  fs.mkdirSync(dir, { recursive: true });
  const assets = [picture];
  if (set === 'a') {
    const src = path.join(dir, 'source.mp4'), rec = path.join(dir,
      'recording.mp4'), frag = path.join(dir, 'scene.frag');
    ff('-loop', '1', '-i', picture, '-t', '3', '-r', '30', '-vf',
      'scale=960:540:force_original_aspect_ratio=increase,crop=854:480:'
      + '\'(iw-854)/2*(1+sin(t))\':\'(ih-480)/2\',format=yuv420p', src);
    ff('-loop', '1', '-i', picture, '-t', '4', '-r', '30', '-vf',
      'scale=-2:1500,crop=390:844:\'t*60\':\'(ih-844)/2\','
      + 'format=yuv420p', rec);
    fs.writeFileSync(frag, FRAG);
    assets.push(src, rec, frag);
  }
  return { file, assets };
}
