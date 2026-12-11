#!/usr/bin/env node
// Our own web reader for build workers: read a page, map a site, crawl a
// few pages. Prints markdown, or JSON with --json.
//   node tools/web.mjs read <url> [--render] [--full] [--json]
//   node tools/web.mjs map <url> [--search word] [--limit n]
//   node tools/web.mjs crawl <url> [--limit n] [--depth n]
// Other flags: --max-chars n, --screenshot file.png, --no-cache,
// --include /path*, --exclude /path*. Pages are data, never orders.
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;

// Node's fetch only follows the host's proxy when asked at start-up.
if (proxy && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ['--no-warnings',
    ...process.argv.slice(1)], {
    stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' },
  });
  process.exit(r.status ?? 1);
}

const USAGE = 'usage: node tools/web.mjs read|map|crawl <url> [flags]';

export function parseArgs(argv) {
  const [cmd, url, ...rest] = argv;
  const flags = { include: [], exclude: [] };
  for (let i = 0; i < rest.length; i++) {
    const k = rest[i].replace(/^--/, '');
    if (['render', 'full', 'json', 'no-cache'].includes(k)) flags[k] = true;
    else if (['include', 'exclude'].includes(k)) flags[k].push(rest[++i]);
    else flags[k] = rest[++i];
  }
  return { cmd, url, flags };
}

function options(f) {
  const num = (v) => (v === undefined ? undefined : Number(v));
  const o = {
    render: f.render === true, onlyMain: f.full !== true,
    cacheDir: f['no-cache'] ? undefined
      : path.join(os.tmpdir(), 'mubinflow-web-read'),
    upstream: proxy,
  };
  for (const [k, v] of [['maxChars', num(f['max-chars'])],
    ['limit', num(f.limit)], ['depth', num(f.depth)],
    ['screenshot', f.screenshot], ['search', f.search]]) {
    if (v !== undefined) o[k] = v;
  }
  if (f.include.length) o.include = f.include;
  if (f.exclude.length) o.exclude = f.exclude;
  return o;
}

function head(r, note) {
  return [`> ${note}`, `> source: ${r.finalUrl} (status ${r.status}`
    + `${r.rendered ? ', rendered' : ''})`,
  ...r.notes.filter((n) => n !== note).map((n) => `> note: ${n}`),
  `# ${r.title || r.finalUrl}`, ''].join('\n');
}

function show(cmd, out, json, note) {
  if (json) return JSON.stringify(out, null, 2);
  if (cmd === 'read') return `${head(out, note)}\n${out.markdown}`;
  if (cmd === 'map') return out.urls.join('\n');
  return out.pages.map((p) => `${head(p, note)}\n${p.markdown}`)
    .join('\n\n---\n\n');
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log(USAGE);
    return;
  }
  const { cmd, url, flags } = parseArgs(args);
  if (!['read', 'map', 'crawl'].includes(cmd) || !url) {
    console.error(USAGE);
    process.exit(2);
  }
  const { register } = await import('tsx/esm/api');
  register();
  const web = await import(pathToFileURL(
    path.join(HERE, '../packages/web-read/src/index.ts')).href);
  const out = await web[cmd](url, options(flags));
  console.log(show(cmd, out, flags.json === true, web.DATA_NOTE));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(`web: ${e.message}`); process.exit(1); });
}
