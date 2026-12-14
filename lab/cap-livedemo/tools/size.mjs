// Gzipped JS (and CSS) per demo page from dist/. Budget: 80 KB JS.
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const dir = 'dist/assets';
const files = readdirSync(dir);
const gz = (f) => gzipSync(readFileSync(`${dir}/${f}`)).length;
for (const page of ['analytics', 'board', 'preview']) {
  const mine = files.filter((f) => f.startsWith(`${page}-`));
  const js = mine.filter((f) => f.endsWith('.js')).reduce(
    (n, f) => n + gz(f), 0);
  const css = mine.filter((f) => f.endsWith('.css')).reduce(
    (n, f) => n + gz(f), 0);
  const shared = files.filter((f) => !/^(analytics|board|preview|index)-/
    .test(f));
  const sharedJs = shared.filter((f) => f.endsWith('.js')).reduce(
    (n, f) => n + gz(f), 0);
  console.log(`${page}: js ${((js + sharedJs) / 1024).toFixed(1)} KB gz `
    + `(shared ${(sharedJs / 1024).toFixed(1)}), css `
    + `${(css / 1024).toFixed(1)} KB gz`);
}
