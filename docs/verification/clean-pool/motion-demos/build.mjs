// Bundles the three script demos with what the repo already holds.
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const root = path.resolve(import.meta.dirname, '../../../..');
const at = (p) => path.join(root, 'packages', p, 'node_modules');
const req = createRequire(at('site-runtime') + '/x.js');
const { build } = req('esbuild');
for (const [entry, name] of [['motion.js', 'motion'], ['react.jsx', 'react'],
  ['three.js', 'three']]) {
  const r = await build({
    entryPoints: [path.join(import.meta.dirname, entry)], bundle: true,
    minify: true, format: 'esm', jsx: 'automatic', metafile: true,
    define: { 'process.env.NODE_ENV': '"production"' },
    nodePaths: [at('site-runtime'), at('ui-micro')],
    outfile: path.join(import.meta.dirname, 'out', `${name}.js`),
  });
  console.log(name, Object.values(r.metafile.outputs)[0].bytes);
}

// stand-in frames and film for canvas.html and film.html (needs ffmpeg)
const frames = path.join(import.meta.dirname, 'frames');
mkdirSync(frames, { recursive: true });
const src = (d) => ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i',
  `testsrc2=s=${d}`];
execFileSync('ffmpeg', [...src('1280x720:r=30:d=2'), '-start_number', '0',
  '-q:v', '8', path.join(frames, '%03d.jpg')]);
execFileSync('ffmpeg', [...src('640x360:r=30:d=4'), '-c:v', 'libvpx-vp9',
  '-b:v', '200k', '-an', path.join(frames, 'film.webm')]);
