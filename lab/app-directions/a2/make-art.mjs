// node --import tsx make-art.mjs [n..]
// Writes assets/art/c1..c5.jpg: Nano Banana 3 on fal, through the
// repo's typed, metered path (tools/lib/preview-image.mjs). No key in
// this session: the proxy adds it. Cap USD 8 for the job. English
// prompts only, no letters in the picture. Each stand-in render is
// the composition reference; the prompt asks for a real photograph.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeImage } from '../../../tools/lib/preview-image.mjs';
import { gatedHttp, jobDir, withUsage, writeCap }
  from '../../../tools/lib/usage.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const JOB = 'INT-a2-art';
const BASE = 'Real studio photograph of a luxury perfume bottle on a '
  + 'surface, shot on a medium format camera, natural imperfections, '
  + 'soft falloff, fine glass reflections, shallow depth of field, '
  + 'quiet and expensive, no text, no letters, no logo. Keep the '
  + 'composition and colour of the reference but make it a photograph. ';
const SCENES = [
  'Warm sandstone surface, amber evening light.',
  'Dark lacquered wood, one warm rim light.',
  'Deep green velvet, gold highlights.',
  'Pale stone, cool pearl light.',
  'Black marble, copper reflections.',
];
// The proxy swaps the key; fal wants the id:secret shape, so a dummy.
const DUMMY = 'Key 00000000-0000-0000-0000-000000000000:'
  + '00000000000000000000000000000000';
const http = (r) => gatedHttp(r.headers?.authorization
  ? { ...r, headers: { ...r.headers, authorization: DUMMY } } : r);
const want = process.argv.slice(2).map(Number);
const dir = jobDir(root, JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 8);
await withUsage({ root, job: JOB, dir, step: 'art', role: 'worker' },
  async () => {
    for (const [i, s] of SCENES.entries()) {
      if (want.length && !want.includes(i + 1)) continue;
      const file = path.join(here, `assets/art/c${i + 1}.jpg`);
      const bytes = fs.readFileSync(file);
      const r = await makeImage({ prompt: BASE + s,
        refs: [{ label: 'composition', bytes }] }, { http });
      fs.writeFileSync(file.replace('.jpg', '-photo.png'), r.png);
      console.log(i + 1, 'cost USD', r.costUsd);
    }
  });
