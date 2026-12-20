#!/usr/bin/env node
// A live run of the logo order, intake to zip (LEDGER 4kg): the real
// order job (packages/worker-service) over the real makers
// (tools/lib/logo-run.mjs) and the real agents, on a made-up cafe, with
// every model call metered into a job folder under a cap. The client's
// own moves are scripted below; nothing else is.
//   node --import tsx tools/logo-live-run.mjs --out <dir> [--cap 3]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { claudeAsk as raw } from './lib/claude-ask.mjs';
import { ensureReferences } from './lib/ensure-references.mjs';
import { orderAsk } from './lib/order-context.mjs';
import { withUsage, writeCap, writeOrderId } from './lib/usage.mjs';
import { buildSystem } from './media-review.mjs';
import { cafeBrief, cafeSheet } from './lib/logo-fixture.mjs';
import { makers, orderStore } from './lib/logo-run.mjs';
import { markPool, OFFERED } from './lib/logo-routes.mjs';
import { paidBy, payPort, signedEvent } from './lib/logo-pay.mjs';
import { LIB } from './lib/logo-lib.mjs';
import { cleanMarks } from './lib/logo-ban-cliche.mjs';

export async function main() {
  const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`);
    return i < 0 ? d : process.argv[i + 1]; };
  const out = path.resolve(arg('out', 'logo-run'));
  const CAP = Number(arg('cap', '3'));
  const JOB = 'C-9001-J001';
  const root = path.join(out, 'jobs');
  const jobDir = path.join(root, 'clients', 'C-9001', 'jobs', `${JOB}-logo`);
  fs.mkdirSync(jobDir, { recursive: true });
  writeCap(jobDir, CAP);
  writeOrderId(jobDir, 'logo-cafe-1');
  process.env.MF_JOBS_ROOT = root;

  const RT = JSON.parse(fs.readFileSync(new URL('../org/runtime.json',
    import.meta.url), 'utf8')).models;
  // No sub-session runs Opus (4ge): a seat that runtime.json gives Opus
  // is run on Sonnet here, and the run says so.
  const modelOf = (seat) => String(RT[seat] ?? RT['logo-designer'])
    .replace(/opus/, 'sonnet');
  const say = (s) => console.log(s);
  const asked = [];
  // The owner's judging hold (4oj, 4ok) refuses a paid run here while
  // it stands: only a dry run, with stand-in agents, goes on.
  if (!process.argv.includes('--dry')) {
    await ensureReferences({ pack: ['logo-designer', 'creative-director',
      'business-kit-designer', 'quality-reviewer'] });
  }

  // The order file every agent call is given first (LEDGER 4kh, 4px).
  const orderDir = path.join(out, 'order-file');
  fs.mkdirSync(orderDir, { recursive: true });
  fs.writeFileSync(path.join(orderDir, 'intake.json'), JSON.stringify({
    brief: cafeBrief, deliverables: { list: ['logo', 'business cards',
      'email signatures', 'stamps'] } }));
  fs.writeFileSync(path.join(orderDir, 'business-read.md'), 'Zaytoon Cafe '
    + 'is a made-up Dubai cafe (Al Quoz): specialty coffee and a '
    + 'home-style Emirati breakfast for office workers and families.\n');
  const orderFile = path.join(orderDir, 'order.json');
  fs.writeFileSync(orderFile, JSON.stringify({ intake: { file: path.join(
    orderDir, 'intake.json') }, businessRead: { file: path.join(orderDir,
    'business-read.md') } }));
  const claudeAsk = orderAsk(raw, orderFile);

  const call = (step, seat, task, files = [], model = modelOf(seat)) =>
    withUsage({ job: JOB, step, role: seat }, async () => {
      const { text: system } = buildSystem(seat);
      const r = await claudeAsk({ model, system, task, files });
      asked.push({ step, seat, model: r.model, costUsd: r.costUsd });
      fs.mkdirSync(path.join(out, 'answers'), { recursive: true });
      fs.writeFileSync(path.join(out, 'answers', `${asked.length}-${step}.txt`),
        `${task}\n\n=== ANSWER ===\n${r.text}\n`);
      return r.text;
    });

  const DRY = process.argv.includes('--dry');
  const IDEAS = ['saffron dawn over the dunes', 'coffee cup as a lighthouse',
    'woven palm leaf craft heritage', 'bold monogram for a busy corner',
    'quiet geometric tile garden'];
  const dryRoutes = (taken = []) => {
    const seen = new Set();
    const pool = cleanMarks(OFFERED, cafeSheet().sector)
      .filter((l) => !taken.includes(l.id));
  const first = pool.filter((l) => !seen.has(l.family)
      && seen.add(l.family));
    const ms = [...first, ...pool.filter((l) => !first.includes(l))]
      .slice(0, 5);
    const hues = ['#d62828', '#2a9d8f', '#3a0ca3', '#e9c46a', '#6a994e'];
    const faces = ['inter', 'dm-serif', 'bebas', 'script', 'archivo'];
    return { routes: ms.map((l, i) => ({ name: `Route ${i}`,
      idea: IDEAS[i], story: `${IDEAS[i]} told in a way ${i}`,
      mark: l.id, font: faces[i], layout: 'side',
      palette: { ground: '#ffffff', ink: '#111111', primary: hues[i],
        secondary: '#888888', accent: '#cccccc' },
      headline: { en: `Head ${i}`, ar: `عنوان ${i}` } })) };
  };
  const takenIn = (t) => (/Do not reuse these marks: ([^.]*)\./.exec(t)?.[1]
    ?? '').split(', ').filter(Boolean);
  const ask = DRY ? async (task) => JSON.stringify(/Make set/.test(task)
    ? dryRoutes(takenIn(task)) : { route: { ...dryRoutes().routes[2] } })
    : (task) => call('logo-routes', 'logo-designer', task);
  const dryRead = async () => cafeSheet().tradeName.en;
  const readBack = DRY ? dryRead : (png) => withUsage({ job: JOB,
    step: 'read-back',
    role: 'quality-reviewer' }, async () => {
    const r = await claudeAsk({ model: 'claude-haiku-5-5', system: 'Read '
      + 'the text in the picture. Reply with the text only.',
    task: 'What does this logo say?',
    files: [{ name: 'logo.png', bytes: png }] });
    asked.push({ step: 'read-back', seat: 'quality-reviewer',
      model: r.model, costUsd: r.costUsd });
    return r.text;
  });

  const VX = await import(new URL('../packages/vector-kit/src/index.ts',
    import.meta.url).href);
  async function seatAsk(q, st) {
    if (DRY) return q.kind === 'consult' ? { stance: 'approve' }
      : { verdict: 'approve', reasons: [] };
    const route = (await import('./lib/logo-run.mjs')).currentRoute(st);
    const png = (await VX.renderPng(route.svg, 512, '#ffffff')).png;
    const files = [{ name: 'logo.png', bytes: png }];
    const kit = st.get('kit-checks.json', []);
    const task = `Approval of the business kit for ${route.name}. `
      + `Question kind: ${q.kind}. The picked route: `
      + `${JSON.stringify({ ...route, svg: undefined })}. The kit passed `
      + `${kit.length} checks, in English and Arabic: cards, signatures, `
      + 'vcards, profile, letterheads, four stamps. Gates: '
      + `${JSON.stringify((st.get('gates.json', {}).stranger ?? [])
        .map((c) => `${c.id}: ${c.verdict}`))}. `
      + (q.kind === 'consult' ? `Question for you: ${q.question}. Reply `
        + 'JSON {"stance":"approve"|"return","reasons":[]}.'
        : 'Reply JSON {"verdict":"approve"|"return"|"doubt","reasons":[]}.');
    const text = await call('approval', q.seat, task, files);
    return JSON.parse(/\{[\s\S]*\}/.exec(text)[0]);
  }

  const st = orderStore(path.join(out, 'order'));
  const T0 = Date.parse('2026-12-20T06:00:00Z');
  let clock = T0;
  const iso = () => new Date(clock).toISOString();
  const m = makers({ st, ask, seatAsk, readBack });

  const WP = '../packages/worker-service/src';
  const { logoOrderPorts, logoJobs } = await import(`${WP}/logo-ports.ts`);
  const { JOBS } = await import(`${WP}/jobs-table.ts`);
  const { memoryRecords } = await import(`${WP}/records.ts`);
  const { SERVICE_DEFAULTS } = await import(`${WP}/settings.ts`);
  const { logoState, mayAsk } = await import(`${WP}/logo-order.ts`);

  const records = memoryRecords();
  const e = { records, settings: SERVICE_DEFAULTS, owner: 'live',
    ports: { logoOrders: logoOrderPorts(st.events, m, iso) },
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        acquireRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } };
  const row = JOBS.find((j) => j.id === 'logo-order');
  const add = (ev) => st.events.add('cafe', 'L1', ev);
  const events = () => st.events.list();

  async function tick(label) {
    const ran = await logoJobs(e, row, 'cafe', iso(), 'Asia/Dubai');
    const s = logoState(await events(), iso());
    say(`\n== ${label}: ${ran.map((r) => `${r.slot}:${r.state}`).join(', ')
      || 'nothing to run'} -> next: ${s.step}`);
    return s;
  }
  const fail = (m2) => { console.error(`FAILED: ${m2}`); process.exit(1); };

  // 1. The client answers intake; reads the brief back; confirms it.
  st.put('brief.json', cafeBrief);
  st.put('sheet.json', cafeSheet());
  await add({ kind: 'intake' });
  await add({ kind: 'brief-confirmed' });
  let s = await tick('before payment (nothing may run)');
  if (s.step !== 'payment') fail('the order should wait for payment');
  // 2. Payment: a verified Stripe test event (made-up keys, recorded seam).
  const { pay, asked: sessions } = payPort();
  const want = { client: 'cafe', order: 'logo-cafe-1', amount: 150000 };
  const made = await pay.create({ client: want.client, period: want.order,
    email: 'salma@zaytoon.example', idempotencyKey: 'logo-cafe-1',
    amount: want.amount, successUrl: 'https://example.test/ok',
    cancelUrl: 'https://example.test/no', lines: [{ quantity: 1,
      unit: want.amount, description: 'Logo and business kit' }] });
  say(`payment asked: ${JSON.stringify(made)} (full amount, no deposit)`);
  const seen = new Set();
  const forged = await paidBy(pay, signedEvent({ ...want },
    'whsec_forged'), want, seen);
  say(`forged call-back: ${JSON.stringify(forged)}`);
  if (forged.paid || sessions.length !== 1) fail('a forged call-back paid');
  const verified = await paidBy(pay, signedEvent({ ...want }), want, seen);
  say(`signed Stripe test event: ${JSON.stringify(verified)}`);
  if (!verified.paid) fail('the verified event did not pay the order');
  await add({ kind: 'paid' });
  s = await tick('after payment: five routes');
  if (s.step !== 'pick') fail(`expected pick, got ${s.step}`);
  const sets = st.get('sets.json');
  say(`routes: ${sets[0].routes.map((r) => `${r.name} (${r.mark})`)
    .join('; ')}`);
  // 3. "None of these": one more set of five, once (4rf, not a round).
  const taken = () => st.get('sets.json').flatMap((x) => x.routes
    .map((r) => r.mark));
  const more = mayAsk(await events(), iso(), 'more', markPool(taken()));
  say(`client asks for five more -> ${JSON.stringify(more)}`);
  if (!more.ok) fail('one more set should be allowed');
  await add({ kind: 'more-asked', at: iso() });
  s = await tick('the second set of five');
  const sets2 = st.get('sets.json');
  say(`set 2: ${sets2[1].routes.map((r) => `${r.name} (${r.mark})`)
    .join('; ')}`);
  // 3b. A third set is refused; the client gives feedback instead (4rq).
  const third = mayAsk(await events(), iso(), 'more', markPool(taken()));
  say(`client asks for a third set -> ${JSON.stringify(third)}`);
  if (third.ok) fail('a third set must be refused');
  // 4. One route is adjusted from the feedback.
  const target = sets2[1].routes[2];
  fs.writeFileSync(path.join(st.dir, 'feedback.txt'), 'I like the third '
    + 'one but it feels cold. Make it warmer, more olive and more hand-made.');
  st.put('target.json', { concept: target.id });
  await add({ kind: 'feedback', at: iso() });
  s = await tick('feedback: one route adjusted');
  // 5. The client picks it, changes the pick within five minutes, and
  //    then it locks.
  await add({ kind: 'picked', concept: sets2[1].routes[0].id, at: iso() });
  clock += 120_000;
  await add({ kind: 'picked', concept: target.id, at: iso() });
  st.put('pick.json', { concept: target.id });
  say(`pick changed after 2 minutes: ${JSON.stringify(mayAsk(
    await events(), iso(), 'pick'))}`);
  s = await tick('inside the five minutes: no work starts');
  if (s.step !== 'pick') fail('work started inside the pick window');
  clock += 301_000;
  say(`a change at 6 minutes: ${JSON.stringify(mayAsk(await events(),
    iso(), 'pick'))}`);
  s = await tick('pick locked: kit, gates, approval');
  // 6. The client reviews: one fact correction (free) and one taste round.
  await add({ kind: 'revision-asked', matter: 'fact', at: iso() });
  st.put('corrections.json', { phones: ['+971 4 000 9876'] });
  await add({ kind: 'revision-asked', matter: 'taste', at: iso() });
  fs.writeFileSync(path.join(st.dir, 'revision.txt'),
    'Slightly deeper green and a bolder face for the name, please.');
  say(`rounds: ${JSON.stringify(mayAsk(await events(), iso(),
    'revision-taste'))}`);
  s = await tick('revision and correction, kit rebuilt');
  await add({ kind: 'accepted', at: iso() });
  s = await tick('accepted: delivery');
  if (!s.done) fail(`expected done, got ${s.step}`);
  const total = asked.reduce((n, a) => n + a.costUsd, 0);
  say(`\nmodel calls: ${asked.length}; cost USD ${total.toFixed(4)} `
    + `(cap ${CAP}); models: ${[...new Set(asked.map((a) => a.model))]}`);
  fs.writeFileSync(path.join(out, 'calls.json'),
    JSON.stringify(asked, null, 1));
  say('LIVE RUN COMPLETE');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.stack); process.exit(1); });
}
