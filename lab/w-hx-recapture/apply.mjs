#!/usr/bin/env node
// Puts the retaken pictures in place where they are better, updates
// the .sha256 lists of the parts, and writes results.json.
//   node apply.mjs --new <dir> --scan <before.json> --jobs <jobs.json>
//        [--root <checkout>] [--dry]
// A picture is replaced only if its verdict is better than the held
// one (drawn, then spinner, then blank). A desktop picture that is
// replaced takes its motion.webm with it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { judgeFile } from '../../tools/lib/stage-blank.mjs';
import { parseList, sha256 } from '../../tools/lib/references.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const ROOT = path.resolve(flag('--root', path.join(HERE, '../..')));
const NEW = path.resolve(flag('--new'));
const RANK = { drawn: 0, spinner: 1, blank: 2 };
const dry = args.includes('--dry');

const scan = JSON.parse(fs.readFileSync(flag('--scan'), 'utf8'));
const jobs = JSON.parse(fs.readFileSync(flag('--jobs'), 'utf8'));
const log = new Map(fs.readFileSync(path.join(NEW, 'log.jsonl'), 'utf8')
  .split('\n').filter(Boolean).map((l) => [JSON.parse(l).key,
    JSON.parse(l)]));
const before = new Map(scan.map((r) => [`${r.part}/${r.family}/${r.slug}`
  + `/${r.kind}`, r.verdict]));

const results = [];
const changed = new Map(); // part -> [repo path]
for (const job of jobs) {
  const l = log.get(job.key);
  if (!l) continue;
  const [family, slug] = job.key.split('/');
  const row = { key: job.key, url: job.url, status: l.desktop?.status,
    canvas: l.desktop?.canvas, phoneCanvas: l.phone?.canvas, parts: {} };
  for (const part of job.parts) {
    row.parts[part] = {};
    for (const kind of ['desktop', 'phone']) {
      const old = before.get(`${part}/${family}/${slug}/${kind}`);
      const file = path.join(NEW, job.key, `${kind}.png`);
      if (old === undefined || !fs.existsSync(file)) continue;
      const now = judgeFile(file).verdict;
      const take = RANK[now] < RANK[old];
      row.parts[part][kind] = { old, now, replaced: take };
      if (!take) continue;
      const rel = `lab/w-hx-${part}/shots/${family}/${slug}`;
      const names = kind === 'desktop' ? ['desktop.png', 'motion.webm']
        : ['phone.png'];
      for (const n of names) {
        const from = path.join(NEW, job.key, n);
        if (!fs.existsSync(from)) continue;
        const to = path.join(ROOT, rel, n);
        if (!dry) {
          fs.mkdirSync(path.dirname(to), { recursive: true });
          fs.copyFileSync(from, to);
        }
        if (!changed.has(part)) changed.set(part, []);
        changed.get(part).push(`${rel}/${n}`);
      }
    }
  }
  results.push(row);
}

// Update the lists: each line keeps its own path spelling.
for (const [part, files] of changed) {
  const list = `lab/w-hx-${part}/shots.sha256`;
  const abs = path.join(ROOT, list);
  const text = fs.readFileSync(abs, 'utf8');
  const entries = parseList(text, list);
  const lines = text.split('\n');
  const idx = new Map();
  let k = 0;
  for (const [i, raw] of lines.entries()) {
    if (raw.trim()) idx.set(entries[k++].path, i);
  }
  for (const f of files) {
    const hash = dry ? '0'.repeat(64) : sha256(path.join(ROOT, f));
    const i = idx.get(f);
    if (i === undefined) {
      lines.splice(lines.length - 1, 0, `${hash}  ${f.replace(
        `lab/w-hx-${part}/`, '')}`);
    } else {
      lines[i] = lines[i].replace(/^[0-9a-f]{64}/, hash);
    }
  }
  if (!dry) fs.writeFileSync(abs, lines.join('\n'));
}
fs.writeFileSync(path.join(HERE, 'results.json'),
  `${JSON.stringify(results)}\n`);
fs.writeFileSync(path.join(HERE, 'changed.json'),
  `${JSON.stringify(Object.fromEntries(changed))}\n`);
const n = [...changed.values()].reduce((a, v) => a + v.length, 0);
console.log(`${results.length} pages, ${n} files replaced in `
  + `${changed.size} parts${dry ? ' (dry run)' : ''}`);
