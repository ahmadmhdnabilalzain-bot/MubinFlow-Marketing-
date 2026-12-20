// node make-art.mjs   Writes assets/art/c1..c5.jpg through the image door.
// Needs a key behind the relay. Without one it stops: nothing is spent.
// Cap: USD 8 for the whole job. English prompts, no text in the pictures.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GEMINI_V1BETA, geminiFetch } from '../../../tools/lib/gemini-door.mjs';
import { jobDir, withUsage, writeCap } from '../../../tools/lib/usage.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const JOB = 'INT-a2-art', MODEL = 'gemini-2.5-flash-image';
const base = 'Studio photograph of a perfume bottle, soft window light, '
  + 'real glass and metal, shallow depth of field, no text, no letters, ';
const SCENES = [
  'warm sandstone surface, amber evening light',
  'dark lacquered wood, a single warm rim light',
  'deep green velvet, gold highlights',
  'pale stone, cool pearl light',
  'black marble, copper reflections',
];
const dir = jobDir(root, JOB);
writeCap(dir, 8);
await withUsage({ root, job: JOB, dir }, async () => {
  for (const [i, s] of SCENES.entries()) {
    const url = `${GEMINI_V1BETA}models/${MODEL}:generateContent`;
    const res = await geminiFetch(url, { method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: base + s }] }] }) });
    if (!res.ok) { console.error('stopped:', res.status, await res.text());
      process.exit(1); }
    const j = await res.json();
    const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
    if (!part) { console.error('no image returned'); process.exit(1); }
    fs.writeFileSync(path.join(here, `assets/art/c${i + 1}.jpg`),
      Buffer.from(part.inlineData.data, 'base64'));
  }
});
