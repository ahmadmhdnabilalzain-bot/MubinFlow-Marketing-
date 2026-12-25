// Retrieval check for the camera, light, colour and cut craft: ten
// paraphrased questions each reach the craft file that holds the answer
// in the top 3 passages, in every service that makes video. Needs the
// built pool (node tools/build-pool.mjs); skipped when it is absent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { retrieve } from './lib/pool-retrieve.mjs';

const ROOT = new URL('../', import.meta.url).pathname;
const has = fs.existsSync(`${ROOT}pool/social-content`);
const SERVICES = ['social-content', 'social-campaigns',
  'pictures-and-video', 'website'];
// [question, kind, a file name that must be in the top 3]
export const QUESTIONS = [
  ['what shot size should the hook of a 9:16 reel be, close-up or wide',
    'make', /craft-shot-size-and-lens/],
  ['which lens look suits a face so it does not look swollen',
    'make', /craft-shot-size-and-lens/],
  ['how do I ask for a slow push-in and where should the move end',
    'make', /craft-camera-moves-by-model/],
  ['what light set-up gives soft flattering skin for a clinic video',
    'make', /craft-light-setups/],
  ['how do I keep the same person across five generated shots',
    'make', /craft-continuity/],
  ['which side of the axis should the camera stay on between two people',
    'make', /craft-continuity|craft-camera-moves/],
  ['how long should each shot stay on screen in a reel and how much '
    + 'longer should I make the clip',
    'make', /craft-cutting-rhythm/],
  ['how do I ask models for footage that grades well across clips',
    'make', /craft-colour-and-looks/],
  ['review checklist for the camera, light and colour of a film',
    'review', /camera-colour-review|craft-camera-colour-index/],
  ['what is a J-cut or an L-cut and when do I use one to join shots',
    'make', /craft-cutting-rhythm/]];

for (const service of SERVICES) {
  test(`${service}: ten questions reach the craft in the top 3`,
    { skip: !has && 'the pool is not built' }, () => {
      const missed = [];
      for (const [q, kind, want] of QUESTIONS) {
        const got = retrieve({ services: [service], kind, query: q,
          root: ROOT, role: 'generation-specialist' });
        const top = got.slice(0, 3).map((p) => p.path);
        if (!top.some((p) => want.test(p))) missed.push(`${q} -> `
          + top.map((p) => p.split('/').pop()).join(', '));
      }
      assert.deepEqual(missed, []);
    });
}
