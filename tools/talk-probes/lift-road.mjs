// One road's probe with every ruling "stands" and the two seats saying what
// `mode` names, in a process of its own: what its talks and held rows then
// say. `node tools/tmp.mjs --tsx node <this> <road> <taste|hard|silent>`.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [road, mode] = process.argv.slice(2);
const dirs = [];
const make = fs.mkdtempSync;
fs.mkdtempSync = (...a) => {
  const dir = make(...a);
  dirs.push(dir);
  return dir;
};
// a talk filed in no job is told on the folder of all jobs, as a live run
const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'lift-jobs-'));
process.env.MF_JOBS_ROOT = jobs;
delete process.env.NODE_TEST_CONTEXT;

const { seatsSay } = await import('../lib/had-testkit.mjs');
const { probeFile } = await import('../lib/talk-channels.mjs');
const { listed } = await import('./shelf.mjs');
const { homeOf } = await import('../lib/talk-home.mjs');
const root = fileURLToPath(new URL('../..', import.meta.url));
Object.assign(seatsSay, { walk: true,
  mode: mode === 'taste' ? undefined : mode });

const read = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return undefined;
  }
};
const files = () => dirs.filter((d) => fs.existsSync(d)).flatMap((d) => fs
  .readdirSync(d, { recursive: true }).map(String)
  .filter((n) => n.endsWith('.json')).map((n) => path.join(d, n)));
/** Every talk and held row the probe left on file. */
function onFile() {
  const talks = new Map();
  const rows = [];
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    if (v.kind === 'held' && v.matter) rows.push(v);
    else if (Array.isArray(v.turns) && v.id && v.state) talks.set(v.id, v);
    Object.values(v).forEach(walk);
  };
  files().forEach((f) => {
    const from = rows.length;
    walk(read(f));
    rows.slice(from).forEach((r) => { r.at = f; });
  });
  return { talks: [...talks.values()], rows };
}

let returned = [];
let error;
try {
  const got = await (await import(probeFile(root, road))).default();
  returned = [got?.confirmed, got?.third].filter(Boolean);
} catch (e) {
  error = String(e.message).slice(0, 300);
}
const kept = onFile();
const live = [...listed(), ...returned];
const all = new Map([...kept.talks, ...live].map((t) => [t.id, t]));
// rows filed on an order kept in memory
for (const t of live) {
  const on = homeOf(t)?.on;
  for (const r of on?.approvals ?? []) {
    if (r.kind === 'held' && !kept.rows.includes(r)) {
      kept.rows.push(Object.assign(r, { at: on }));
    }
  }
}
const of = (id) => kept.rows.filter((r) => r.talk === id || r.matter === id);
// the most rows one order holds for the talk `id`
const most = (id) => Math.max(0, ...of(id).map((r) => of(id)
  .filter((x) => x.at === r.at).length));
const stood = [...all.values()].filter((t) => t.ruler && t.stands === true);
process.stdout.write(`\nLIFT ${JSON.stringify({ asked: seatsSay.asked, error,
  held: kept.rows.map((r) => r.talk ?? r.matter),
  stood: stood.map((t) => ({ id: t.id, lifted: t.lifted,
    rows: of(t.id).length, most: most(t.id),
    why: of(t.id).map((r) => r.why).join(' ') })) })}\n`);
process.exit(0);
