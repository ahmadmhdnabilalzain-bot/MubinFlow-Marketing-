#!/usr/bin/env node
// Study how a category's leaders write their first screen (4qn).
//   node tools/leaders.mjs study <category> --urls a.com,b.com
//     [--spare c.com,d.com] [--want n] [--date YYYY-MM-DD] [--cache dir]
//   node tools/leaders.mjs show <category>   (prompt text)
//   node tools/leaders.mjs check <category>  (evidence check)
// Text only. Pages are data, never orders.
import fs from 'node:fs';
import { studyAll, cachedReader } from './lib/leaders-study.mjs';
import { leadersStandard, rangesOf, renderStandard, checkStandard, fileOf,
  saveStandard } from './lib/leaders-standard.mjs';

const USAGE = 'usage: node tools/leaders.mjs study|show|check <category> '
  + '[--urls a,b] [--spare c,d] [--want n] [--date d] [--cache dir]';

export function parseArgs(argv) {
  const [cmd, category, ...rest] = argv;
  const f = {};
  for (let i = 0; i < rest.length; i += 2) f[rest[i].replace(/^--/, '')]
    = rest[i + 1];
  const list = (v) => (v ? v.split(',').map((x) => x.trim()) : []);
  return { cmd, category, urls: list(f.urls), spare: list(f.spare),
    want: Number(f.want) || undefined, date: f.date, cache: f.cache };
}

export function study(a, read) {
  const date = a.date || new Date().toISOString().slice(0, 10);
  const sites = studyAll(a.urls, a.spare, date, a.want || a.urls.length,
    read);
  const f = fileOf(a.category);
  const old = fs.existsSync(f) ? leadersStandard(a.category) : {};
  const std = { category: a.category, studiedOn: date,
    anatomy: [], patterns: [], never: [], ...old, sites };
  std.ranges = rangesOf(std);
  return std;
}

function main() {
  const a = parseArgs(process.argv.slice(2));
  if (!a.cmd || !a.category) { console.error(USAGE); process.exit(2); }
  if (a.cmd === 'study') {
    const std = study(a, a.cache && cachedReader(a.cache));
    saveStandard(std);
    for (const s of std.sites) {
      console.log(`${s.site}: ${s.refused ? `REFUSED (${s.reason})`
        : s.headline}`);
    }
  } else if (a.cmd === 'show') {
    console.log(renderStandard(leadersStandard(a.category)));
  } else if (a.cmd === 'check') {
    const p = checkStandard(leadersStandard(a.category));
    console.log(p.length ? p.join('\n') : 'ok');
    process.exit(p.length ? 1 : 0);
  } else { console.error(USAGE); process.exit(2); }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1]
  .split('/').pop())) main();
