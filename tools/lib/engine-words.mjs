// The words of the engine a built page carries: what the installed builder
// bundles (our packages' source and three.js). Known by content, so a
// bundle is judged the same on any machine, after any restart or deploy.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const site = createRequire(path.join(ROOT,
  'packages/site-runtime/package.json'));
const SOURCE = /\.(ts|mjs|js|glsl)$/;

/** One sentence as it reads, however the minifier spelled it. */
export const plain = (s) => s
  .replace(/\\u\{?([0-9a-fA-F]{4})\}?/g,
    (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/\\(['"`/])/g, '$1').replace(/\\[nrt]/g, ' ')
  .replace(/\s+/g, ' ');

const under = (dir) => (fs.existsSync(dir)
  ? fs.readdirSync(dir, { recursive: true }).map(String)
    .filter((f) => SOURCE.test(f) && !/node_modules|\.test\./.test(f))
    .map((f) => path.join(dir, f)) : []);

function sources() {
  const packages = path.join(ROOT, 'packages');
  const ours = fs.readdirSync(packages)
    .flatMap((p) => under(path.join(packages, p, 'src')));
  const three = path.dirname(site.resolve('three'));
  return [...ours, ...under(path.join(ROOT, 'tools/lib/web-runtime')),
    ...under(three),
    ...under(path.join(three, '..', 'examples', 'jsm'))];
}

let text;
/** True where the engine's own source holds `sentence`. */
export function engineSays(sentence) {
  // strings joined in the source are one string in the bundle
  text ??= plain(sources().map((f) => fs.readFileSync(f, 'utf8')).join('\n')
    .replace(/(['"`])\s*\+\s*(['"`])/g, ''));
  return text.includes(plain(sentence).trim());
}
