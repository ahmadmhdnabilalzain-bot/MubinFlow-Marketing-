#!/usr/bin/env node
// Writes docs/standards/product-policy.md (and -2, -3, ... when it is
// long) from org/. `--check` writes nothing and exits 1 on any change.
// tools/gen-policy.mjs runs the same build, so `pnpm gen` writes these.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from './lib/policy-doc.mjs';

export const DIR = 'docs/standards';
const STALE = /^product-policy(-\d+)?\.md$/;
// We send no list e-mail for clients (org/settled/README.md, 4uf): the
// host still holds these rows, the map of what we do leaves them out.
const NOT_DONE = ['send-in-approved-flow', 'send-one-off-campaign',
  'go-live-flow', 'send-above-release-gate', 'restart-sends-or-flows',
  'use-new-segment-for-send', 'approved-message-flow'];

/** `x` without any row or name of what is not done. */
function done(x) {
  if (Array.isArray(x)) return x.filter((v) => !NOT_DONE.includes(v?.id
    ?? v?.standing ?? v)).map(done);
  if (NOT_DONE.includes(x)) return null;
  if (!x || typeof x !== 'object') return x;
  return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, done(v)]));
}

function readDir(root, dir) {
  const full = path.join(root, 'org', dir);
  return fs.readdirSync(full).filter((f) => f.endsWith('.json')).sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(full, f), 'utf8')));
}

// Returns [[file name, text], ...] for the folder docs/standards.
export function build(root) {
  const read = (f) => JSON.parse(
    fs.readFileSync(path.join(root, 'org', f), 'utf8'));
  const files = readDir(root, 'release-policy');
  const pick = (key) => files.flatMap((f) => f[key] ?? []);
  const life = { artifacts: Object.assign({}, ...readDir(root, 'lifecycle')
    .map((s) => s.artifacts ?? {})) };
  return render(done({ agents: read('org.json').agents.map((a) => a.id),
    classes: pick('classes'), standing: pick('standingReleases'),
    never: pick('never'), product: read('product.json'),
    services: read('services.json').services, life }));
}

export function staleFiles(root, keep) {
  const dir = path.join(root, DIR);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => STALE.test(f)
    && !keep.includes(f));
}

export function main(argv) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const i = argv.indexOf('--root');
  const root = i >= 0 ? path.resolve(argv[i + 1]) : path.resolve(here, '..');
  let files;
  try {
    files = build(root);
  } catch (e) {
    console.error(`policy table: ${e.message}`);
    return 1;
  }
  const stale = staleFiles(root, files.map(([n]) => n));
  if (argv.includes('--check')) {
    let bad = 0;
    for (const [name, text] of files) {
      const out = path.join(root, DIR, name);
      const disk = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : null;
      if (disk !== text) {
        console.error(`${DIR}/${name} is out of date: run pnpm gen`);
        bad = 1;
      }
    }
    for (const f of stale) {
      console.error(`${DIR}/${f} is left over: run pnpm gen`);
      bad = 1;
    }
    if (!bad) console.log('policy table is up to date');
    return bad;
  }
  fs.mkdirSync(path.join(root, DIR), { recursive: true });
  for (const f of stale) fs.rmSync(path.join(root, DIR, f));
  for (const [name, text] of files) {
    fs.writeFileSync(path.join(root, DIR, name), text);
    console.log(`wrote ${DIR}/${name}`);
  }
  return 0;
}

if (process.argv[1]
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
