// The silent-seat table for a search order: each seat the service asks,
// silent on days 1 to 5, two ways, closed three ways; each run against a
// clean order. node tools/lead/proof/silent-search.mjs [outDir] [days]
// No paid call and no model call: the model command is a stand-in.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const out = path.resolve(process.argv[2]
  ?? fs.mkdtempSync(path.join(os.tmpdir(), 'silent-search-')));
const days = process.argv[3] ?? '40';
// days the seat stays silent
const DARK = process.argv[4] ?? '5';
fs.mkdirSync(out, { recursive: true });
// the specialist is asked only about a returned set
const SEATS = [['performance-lead', ''], ['marketing-analyst', ''],
  ['seo-specialist', '1']];
const HOWS = (process.env.HOWS ?? 'unreachable,late,hung,empty').split(',');
const CLOSES = (process.env.CLOSES ?? 'nobody,goon,page').split(',');

/** One run of the rig; what it wrote, read back. */
function run(name, env) {
  const file = path.join(out, `${name}.txt`);
  fs.rmSync(file, { force: true });
  const got = spawnSync('bash', [path.join(HERE, 'silent-search.sh')], {
    env: { ...process.env, ...env, DAYS: days, DARK, OUT: file },
    encoding: 'utf8', timeout: 900_000 });
  if (!fs.existsSync(file)) {
    throw new Error(`${name}: no output\n${got.stdout.slice(-2000)}`);
  }
  return read(fs.readFileSync(file, 'utf8'));
}

function read(text) {
  const last = /RESULT .*delivered=(\S+) paid-calls=(\d+)/.exec(text);
  const rows = [...text.matchAll(/^day (\d+):.*open-rows=(\d+)/gm)]
    .map((m) => Number(m[2]));
  const lines = [];
  let day = 0;
  for (const l of text.split('\n')) {
    day = Number(/^day (\d+):/.exec(l)?.[1] ?? day);
    const said = /^ {2}client: (.*)/.exec(l)?.[1];
    // the lines of a day are written under its row
    if (said) lines.push([day, said]);
  }
  const done = /^DONE (.*)$/m.exec(text)[1].split(',');
  const items = Number(/^ITEMS (\d+)$/m.exec(text)[1]);
  const asks = /^ASKS ?(.*)$/m.exec(text)[1];
  return { delivered: last[1], paid: Number(last[2]), rows, lines, done,
    items, asks };
}

/** "1x1 2x39": open rows, days running at each count. */
const runs = (rows) => rows.reduce((all, n) => {
  if (all.at(-1)?.[0] === n) all.at(-1)[1] += 1;
  else all.push([n, 1]);
  return all;
}, []).map(([n, d]) => `${n} for ${d}d`).join(', ');

const clean = { '': run('clean', { SEAT: 'none' }),
  1: run('clean-returned', { SEAT: 'none', RETURNS: '1' }) };
const table = [];
let failed = 0;
for (const [seat, returns] of SEATS) {
  for (const how of HOWS) {
    for (const close of CLOSES) {
      const r = run(`${seat}-${how}-${close}`, { SEAT: seat, HOW: how,
        CLOSE: close, ...(returns ? { RETURNS: returns } : {}) });
      const base = clean[returns];
      const lost = base.done.filter((s) => !r.done.includes(s));
      const bad = [r.delivered === 'never' ? 'not delivered' : '',
        r.items > 1 ? `${r.items} items open at once` : '',
        lost.length ? `never done: ${lost.join(' ')}` : '',
        r.paid < base.paid ? `${base.paid - r.paid} answers never got` : '',
        r.paid > base.paid ? `bought ${r.paid - base.paid} more` : '']
        .filter(Boolean);
      failed += bad.length ? 1 : 0;
      table.push(`${seat} | ${how} | ${close} | day ${r.delivered} | ${
        r.paid} (clean ${base.paid}) | items ${r.items} | asked at ${
        r.asks} | ${bad.join('; ') || 'ok'}`);
      console.log(table.at(-1));
    }
  }
}
const lines = fs.readdirSync(out).filter((f) => f.endsWith('.txt')
  && f !== 'TABLE.txt').flatMap((f) => read(fs.readFileSync(path.join(out, f),
  'utf8')).lines.map(([d, l]) => `${f.replace('.txt', '')} day ${d}: ${l}`));
const head = `ORDER CASES ${table.length}, FAILED ${failed}`;
fs.writeFileSync(path.join(out, 'TABLE.txt'), [head, `clean: delivered day ${
  clean[''].delivered}, ${clean[''].paid} paid calls`, ...table,
  '--- client lines ---', ...lines, ''].join('\n'));
console.log(head, path.join(out, 'TABLE.txt'));
process.exit(failed ? 1 : 0);
