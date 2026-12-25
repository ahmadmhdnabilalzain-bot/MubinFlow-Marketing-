// NODE_USE_ENV_PROXY=1 node --import tsx make-art.mjs [name..]
// Pictures for the prototype: Nano Banana 3 on fal, through the repo's
// typed, metered path (tools/lib/preview-image.mjs, gatedHttp). The
// proxy adds the real key; the dummy below only has fal's shape.
// Cap USD 0.5 for this job. English prompts, no letters in a picture.
// Writes assets/art/<name>-new.png; convert and replace by hand.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeImage } from '../../../tools/lib/preview-image.mjs';
import { gatedHttp, jobDir, withUsage, writeCap }
  from '../../../tools/lib/usage.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const JOB = 'INT-a2-art2';
const LOOK = 'Real studio photograph, shot on a medium format camera, '
  + 'natural imperfections, soft light falloff, shallow depth of field, '
  + 'quiet and expensive, no text, no letters, no logo. ';
const SCENES = [
  'A tall slim rectangular perfume flacon of clear glass with amber '
  + 'liquid and a small brass cap, on a warm sandstone ledge, amber light.',
  'A round heavy glass perfume bottle like a smooth stone, dark red '
  + 'liquid, a thin gold collar, on dark lacquered wood, one rim light.',
  'A low wide flat-topped square perfume bottle of deep green glass with '
  + 'a thick glass stopper, on green velvet, gold highlights.',
  'A tapered cylinder perfume bottle of pale pink frosted glass with a '
  + 'long silver pin cap, on pale stone, cool pearl light.',
  'A faceted diamond-cut perfume bottle of black glass with a copper '
  + 'neck ring, on black marble, copper reflections.',
];
const PLATE = 'A dark stone plinth edge in an empty black photography '
  + 'studio, the plinth surface in the lower third, warm amber light '
  + 'glowing low behind it, nothing else in frame, wide, calm.';
const NAMES = ['c1', 'c2', 'c3', 'c4', 'c5', 'plate'];
const DUMMY = 'Key 00000000-0000-0000-0000-000000000000:'
  + '00000000000000000000000000000000';
const http = (r) => gatedHttp(r.headers?.authorization
  ? { ...r, headers: { ...r.headers, authorization: DUMMY } } : r);
const want = process.argv.slice(2);
const dir = jobDir(root, JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 0.5);
const ref = fs.readFileSync(path.join(here, 'assets/art/ref.png'));
await withUsage({ root, job: JOB, dir, step: 'art', role: 'generation-specialist' },
  async () => {
    for (const [i, name] of NAMES.entries()) {
      if (want.length && !want.includes(name)) continue;
      const prompt = LOOK + (i < 5 ? SCENES[i] : PLATE);
      const r = await makeImage({ prompt,
        refs: [{ label: 'dark ground', bytes: ref }] }, { http });
      fs.writeFileSync(path.join(here, `assets/art/${name}-new.png`), r.png);
      console.log(name, 'cost USD', r.costUsd);
    }
  });
