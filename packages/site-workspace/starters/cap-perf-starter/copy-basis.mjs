// Copies the Basis transcoder next to the page so no CDN is needed.
// Runs before dev and build (see package.json).
import { cpSync, mkdirSync } from 'node:fs';

const from = 'node_modules/three/examples/jsm/libs/basis';
mkdirSync('public/basis', { recursive: true });
for (const f of ['basis_transcoder.js', 'basis_transcoder.wasm']) {
  cpSync(`${from}/${f}`, `public/basis/${f}`);
}
