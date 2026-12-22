// node fold.cjs <site dir> <out dir> [page]...: the pictures exactly as the
// site reviewer is shown them.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const [, , dir, out, ...pages] = process.argv;
const DEFAULT = ['en/index.html', 'en/insurance-brokers.html',
  'ar/index.html'];
const look = path.resolve(__dirname, '../lib/site-build/look.mjs');

(async () => {
  const { shoot } = await import(pathToFileURL(look));
  const shots = await shoot(dir, pages.length ? pages : DEFAULT);
  for (const s of shots) fs.writeFileSync(path.join(out, s.name), s.bytes);
})();
