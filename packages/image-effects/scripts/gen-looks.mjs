// Reads the d, d2 and d3 catalogue rows of the image-effect-editor unit
// and writes src/looks.json: one record per page with its control
// lines, choices and colours as the capture listed them. `--check`
// fails on drift.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const out = path.join(here, '../src/looks.json');
const UNIT = 'image-effect-editor';

export function build() {
  const dir = path.join(root, 'org/horizonx-catalogue');
  const pages = new Map();
  for (const f of ['d', 'd2', 'd3']) {
    const rows = JSON.parse(fs.readFileSync(`${dir}/${f}.json`, 'utf8'));
    for (const r of rows) {
      if (r.gap?.unit !== UNIT && r.verdict === undefined) continue;
      const slug = r.url.split('/').pop();
      const prev = pages.get(slug);
      if (!prev || r.controls.count > prev.count) {
        pages.set(slug, { slug, name: r.name, count: r.controls.count,
          row: r });
      }
    }
  }
  return [...pages.values()].sort((a, b) => a.slug.localeCompare(b.slug))
    .map(({ slug, name, row }) => ({
      slug, name, controls: row.controls.ranges,
      choices: row.controls.choices,
      other: row.controls.other.filter((o) => !o.startsWith('file ')),
      exports: row.exports.stacks,
    }));
}

const body = `${JSON.stringify(build(), null, 1)}\n`;
if (process.argv[2] === '--check') {
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== body) {
    console.error('looks.json is out of date: node scripts/gen-looks.mjs');
    process.exit(1);
  }
} else fs.writeFileSync(out, body);
