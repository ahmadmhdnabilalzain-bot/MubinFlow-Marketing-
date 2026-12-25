// Live run (LEDGER 4kg): the concept step's three writer seats on a
// made-up order, real models through our own gateway, no paid picture.
// It prints the guide and study files each sent message names.
//   node lab/w-review-studies/run.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claudeAsk } from '../../tools/lib/claude-ask.mjs';
import { useSpawn } from '../../tools/lib/claude-spawn.mjs';
import { draftCards, gateCards } from '../../tools/lib/concept-cards.mjs';
import { barFor } from '../../tools/lib/sector-bar.mjs';
import { withSectorBar } from '../../tools/lib/sector-bar-door.mjs';

const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'review-live-'));
process.env.MF_JOBS_ROOT = jobs;
process.env.MF_SPEND_ROOT = path.join(jobs, 'spend');
const MODEL = 'claude-sonnet-5-6';
const named = (text, re) => [...text.matchAll(re)].map((m) => m[1]);

useSpawn((cmd, args, opts) => {
  const p = spawn(cmd, args, opts);
  const end = p.stdin.end.bind(p.stdin);
  p.stdin.end = (line) => {
    const sent = JSON.parse(line).message.content.at(-1).text;
    console.log(`SENT ${sent.length} characters`);
    console.log('  guides', named(sent,
      /^### From \S*\/(sector-bars\/\S+)$/gm).join(' '));
    console.log('  studies', named(sent,
      /^#### From \S*\/websites\/(\S+)\.md$/gm).join(' '));
    end(line);
  };
  return p;
});

// a made-up UAE clinic group; no test kit, which would swap in
// stand-in guides
const brief = path.join(jobs, 'client-brief.json');
fs.writeFileSync(brief, JSON.stringify({ body: {
  offerAndSalesProcess: { heroStock: ['Acme - Dental', 'Acme - Optics',
    'Acme - Physio'].map((product) => ({ product, inStock: true })) },
  snapshot: { business: 'Acme runs clinics across Dubai. It sells '
    + 'booking software to clinics.' },
  customers: { idealCustomerWho: 'Clinic owners in the UAE.' } } }));
const order = { orderId: 'acme-clinics', client: 'acme-clinics',
  job: 'other', names: { en: 'Acme' }, sector: 'health',
  records: [{ artifact: 'client-brief', files: [brief] }],
  brand: { kind: 'existing', logo: { file: 'acme.svg' }, colours: [
    { hex: '0B2B26' }, { hex: 'F2EFE6' }, { hex: 'C9B27C' }],
  tone: [{ note: 'Warm and clinical, never cold.' }] },
  sectorPatterns: { names: ['suite-first', 'proof-wall'] },
  freshEyes: { sector: ['clinic', 'health'], offer: ['booking',
    'software'] } };
const bar = barFor(order);
console.log('BAR', bar.row.id, 'ready', bar.ok, 'points', bar.points.length);
console.log('ORDER', order.orderId, '(made up), sector', order.sector);
const got = await withSectorBar(() => order, () => draftCards(order, {
  ask: claudeAsk, models: { cd: MODEL, sonnet: MODEL },
  job: 'INT-review-live', jobsRoot: jobs }));
for (const s of got.seats) {
  console.log('SEAT', s.lens, s.model, 'cards', s.cards.length,
    'cost estimate reported', s.costUsd, s.error ? `ERROR ${s.error}` : '');
}
const { kept, dropped } = gateCards(order, got.cards);
console.log('GATES kept', kept.length, 'dropped', dropped.length);
for (const c of kept.slice(0, 3)) console.log('CARD', c.id, c.headline);
const usage = fs.readFileSync(path.join(jobs, 'internal/INT-review-live',
  'usage.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
for (const l of usage.filter((x) => x.outcome !== 'pending')) {
  console.log('LINE', l.role, l.outcome, 'expected tokens',
    l.expectedTokensIn, 'bar', l.bar?.row, 'points', l.bar?.points.length,
    'unsaid', l.bar?.unsaid?.length ?? 0, l.reason ?? '');
}
fs.rmSync(jobs, { recursive: true, force: true });
