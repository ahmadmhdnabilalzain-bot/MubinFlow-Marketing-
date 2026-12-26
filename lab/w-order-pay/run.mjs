// Live run of payment and margin by order (LEDGER 4lt, 4lo, 4la, 4kg),
// on temporary copies, no paid call sent. A website order is walked from
// the pick to payment to the build with the real flow tool: the build is
// refused unpaid, refused when ANOTHER order is paid, and starts when its
// own order is paid. The job's metered calls then go through the real
// gateway (tools/lib/usage.mjs; the network is a local stand-in, so
// nothing is bought) into the usage.jsonl of an internal job that
// belongs to the order, and tools/order-margin.mjs prints the margin.
// Run: node --import tsx lab/w-order-pay/run.mjs > lab/w-order-pay/output.txt
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  gatedFetch, jobDir, withUsage, writeCap,
} from '../../tools/lib/usage.mjs';
import { GEMINI_V1BETA } from '../../tools/lib/gemini-door.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..', '..');
const flowTool = path.join(root, 'tools', 'visual-flow.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'order-pay-'));
const order = path.join(tmp, 'order.json');
const join = (v) => Array.isArray(v) ? v.map(join) : v && typeof v ===
  'object' ? (v.$lines ? v.$lines.map(join).join(' ') : Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, join(x)]))) : v;
const fixture = (id) => join(JSON.parse(fs.readFileSync(path.join(root,
  `packages/contract/tests/fixtures/marketing/${id}.json`), 'utf8')));
const rec = (artifact, o = {}) => ({ artifact, role: 'creative-director',
  kind: 'sign-off', orderFileVersion: 1, points: [], costUsd: 0,
  reviewFile: 'lab/gaps/U03/review.md', ...o });
const go = (args) => spawnSync('node', [flowTool, ...args],
  { encoding: 'utf8', cwd: root });
const say = (label, r) => console.log(`## ${label}\n${(r.stdout +
  r.stderr).trim()}\n`);
const file = (name, v) => {
  const f = path.join(tmp, name);
  fs.writeFileSync(f, JSON.stringify(v));
  return f;
};
const step = (label, record, doc) => say(label, go(['step', order,
  file('rec.json', record), ...(doc ? ['--doc', file('doc.json', doc)]
    : [])]));
const build = (label) => say(label, go(['build', order,
  file('build.json', rec('website-build', { role: 'web-developer',
    kind: 'make' }))]));
const by = (role) => ({ name: 'A person', role });
const ORDER5 = ['drum-glow', 'cup-layers', 'bean-path', 'quoz-map',
  'sack-skyline'];
const concept = fixture('website-concept');
const pics = fixture('website-concept-pictures');
const council = fixture('council-record');
const SRC = ['client-brief', 'assessment-website', 'brand-guidelines',
  'website-brief'];
const sign = (artifact, design) => rec(artifact,
  design ? { design } : {});
const mk = (artifact, role, design) => rec(artifact, { role, kind: 'make',
  ...(design ? { design } : {}) });

console.log('# 1. the order: acme-site-1, a website for a client\n');
say('1.1 the job opens on its own order', go(['init', order, '--signed',
  ['client-brief', 'assessment-website', 'brand-guidelines', 'website-copy',
    'measurement-plan', 'website-brief'].join(','), '--job', 'client',
  '--scenario', 'upgrade', '--order-id', 'acme-site-1', '--read',
  'lab/visual-flow/business-read.md', '--read-by', 'strategist',
  '--read-signed-by', 'creative-director']));
step('1.2 the council record', sign('council-record'), council);
const cc = structuredClone(concept);
cc.body.conceptReview = { job: 'client', shownToClient: false };
cc.body.sourcesRead = SRC.map((source) => ({ source }));
step('1.3 the concept', sign('website-concept'), cc);
step('1.4 the pictures, shortlisted', sign('website-concept-pictures'),
  pics);
say('1.5 the client picks', go(['pick', order, file('pick.json', {
  pick: 'cup-layers', order: ['cup-layers', ...ORDER5.filter((x) =>
    x !== 'cup-layers')], by: by('client') })]));
step('1.6 the visuals on the pick', sign('website-visuals', 'cup-layers'));
say('1.7 the client chooses static', go(['motion', order, file('m.json',
  { motion: 'static', by: by('client') })]));
step('1.8 the design', sign('website-design', 'cup-layers'));

console.log('# 2. payment is by order\n');
build('2.1 the build, nothing paid');
say('2.2 ANOTHER order (bolt-site-1) is paid', go(['paid', order,
  '--order', 'bolt-site-1']));
build('2.3 the build, only bolt-site-1 paid: still refused');
say('2.4 acme-site-1 is paid', go(['paid', order]));
build('2.5 the build, its own order paid: it starts');

console.log('# 3. the job\'s metered calls, on the order\n');
const jobs = path.join(tmp, 'jobs');
const dir = jobDir(jobs, 'INT-order-pay') ?? path.join(jobs, 'internal',
  'INT-order-pay');
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 3);
const real = globalThis.fetch;
globalThis.fetch = async () => new Response(JSON.stringify({
  responseId: 'stand-in', usageMetadata: { promptTokenCount: 2000,
    candidatesTokenCount: 400 } }), { status: 200,
  headers: { 'content-type': 'application/json' } });
const G = `${GEMINI_V1BETA}/models/`;
const call = (model, step) => withUsage({ job: 'INT-order-pay', step,
  role: 'web-developer', root: jobs, order: 'acme-site-1' }, () =>
  gatedFetch(`${G}${model}:generateContent`, { method: 'POST',
    body: JSON.stringify({ contents: [{ parts: [{ text: 'hello' }] }] }) }));
await call('gemini-4-carbon', 'website-build');
await call('gemini-4-carbon', 'website-build');
await call('nano-banana-3', 'website-visuals');
try {
  await withUsage({ job: 'INT-order-pay', step: 'website-build',
    role: 'web-developer', root: jobs, order: 'bolt-site-1' }, () =>
    gatedFetch(`${G}gemini-4-carbon:generateContent`, { method: 'POST',
      body: '{}' }));
} catch (e) { console.log(`REFUSED ${e.message}\n`); }
const loose = path.join(jobs, 'internal', 'INT-no-order');
fs.mkdirSync(loose, { recursive: true });
writeCap(loose, 3);
await withUsage({ job: 'INT-no-order', step: 'review', role: 'quality-reviewer',
  root: jobs }, () => gatedFetch(`${G}gemini-4-carbon:generateContent`,
  { method: 'POST', body: '{}' }));
globalThis.fetch = real;
console.log(fs.readFileSync(path.join(dir, 'usage.jsonl'), 'utf8')
  .split('\n').filter(Boolean).map((l) => {
    const j = JSON.parse(l);
    return `${j.step} ${j.provider}/${j.model} kind=${j.kind} `
      + `order=${j.order} costUsd=${j.costUsd}`;
  }).join('\n') + '\n');

console.log('# 4. the margin of the order\n');
const m = spawnSync('node', ['--import', 'tsx', 'tools/order-margin.mjs',
  'acme-site-1', '--price', '5000.00', '--client', 'acme', '--root', jobs],
{ encoding: 'utf8', cwd: root });
console.log((m.stdout + m.stderr).trim());
