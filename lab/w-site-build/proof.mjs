// The live proof of the whole-site build (LEDGER 4kg): the real build
// step on a copy of jobs/mubinflow-ae-site, stand-in seats, no paid
// call. usage: node lab/w-site-build/proof.mjs <work folder>
// The loop's config is given an open hold for this free run only, as
// the loop's own tests do; the owner's hold is not touched.
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(process.argv[2] ?? '/tmp/site-proof');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const { config: loopOf, stepAsk } = await import(
  '../../tools/lib/gen-loop-testkit.mjs');

const { standInOrder } = await import('../../tools/lib/site-build-standin.mjs');
const { standInAsk } = await import('../../tools/lib/site-build-fixture.mjs');
const { buildMaker } = await import('../../tools/lib/website-build-maker.mjs');
const { guidelinesOf } = await import('../../tools/lib/plan-guidelines.mjs');
const { config } = await import('../../tools/lib/pre-make.mjs');

// usage: ... <work folder> [--samples]: the site documents' sample brief
// and copy (real shapes, stand-in Arabic) instead of the fixtures
const samples = process.argv.includes('--samples')
  ? path.resolve('lab/w-site-docs/samples') : undefined;
const { file, order, deps } = standInOrder(dir, undefined, { samples });
const calls = [];
const make = buildMaker({ ...deps, live: true, keep: true, ask: stepAsk(standInAsk(calls)),
  loop: loopOf(false) });
const started = Date.now();
const r = await make({ step: 'website-build', order, file,
  jobNumber: 'INT-proof', guidelines: guidelinesOf(config()) });
const rec = r.records?.[0];
console.log(JSON.stringify({ ok: r.ok ?? true, message: r.message,
  faults: r.faults?.slice(0, 40), pages: rec?.pages,
  fallbacks: rec?.fallbacks, designPass: rec?.designPass,
  calls: calls.length,
  seconds: Math.round((Date.now() - started) / 1000),
  build: rec ? path.join(dir, rec.buildDir) : null }, null, 1));
process.exit(rec ? 0 : 1);
