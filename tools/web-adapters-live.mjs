// Live proof of the R2B adapters (LEDGER 4kg, 4vy): one website order
// for the stand-in UAE business, driven through the flow's own port at
// its build step, as tools/web-assemble-live.mjs does (R2). The draft
// is a real Sonnet call on the session (4us); the review is held (4ts).
// Run: node --import tsx tools/web-adapters-live.mjs <out-dir> [--stub]
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { guardStub } from './lib/stub-guard.mjs';
import { makersFor } from './lib/website-makers.mjs';
import { standInGate } from './lib/arabic-headlines.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { summaryOf } from './lib/web-assemble.mjs';
import { config as loopOf, stepAsk } from './lib/gen-loop-testkit.mjs';
import { seedOrder, standInPicture, STAND_IN }
  from './live/web-assemble/seed.mjs';
import { MARKUP_CONCEPT } from './live/web-adapters/seed.mjs';
import { measure } from './live/web-adapters/measure-markup.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/reach/adapters-markup/order');
const stub = process.argv.includes('--stub');
guardStub(stub);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
process.env.SEO_GEO_VITALS = process.env.SEO_GEO_VITALS ?? 'off';
const say = (s) => process.stdout.write(`${s}\n`);

const file = seedOrder(out, MARKUP_CONCEPT);
const picture = await standInPicture(out);
const flow = await import('./visual-flow.mjs');
const draft = stub ? (await import('./live/web-assemble/stub.mjs')).draft
  : claudeAsk;
const makers = makersFor({ live: true, ask: stepAsk(draft),
  ...(stub ? { arabicGate: standInGate } : {}),
  loop: loopOf(false), jobsRoot: path.join(out, 'jobs'),
  blocks: summaryOf(), assets: [picture], origin: STAND_IN.origin,
  now: '2026-12-21' });
const port = websiteOrderPort(STAND_IN.client, { [STAND_IN.client]: file },
  flow, false, makers);
const c = STAND_IN.client;
say(`state before: ${JSON.stringify(await port.state(c, c))}`);
say(`spend: ${JSON.stringify(await port.maySpend(c, c, 'website-build'))}`);
const ran = await port.run(c, c, 'website-build');
say(`run: ${JSON.stringify(ran).slice(0, 700)}`);
say(`state after: ${JSON.stringify(await port.state(c, c))}`);
const order = JSON.parse(fs.readFileSync(file, 'utf8'));
const rec = order.records.findLast((r) => r.artifact === 'website-build');
if (!rec) process.exit(1);
say(`record: ${JSON.stringify({ assembled: rec.assembled, layer: rec.layer,
  costUsd: rec.costUsd, model: rec.model })}`);
await measure(path.resolve(path.dirname(file), rec.buildDir),
  path.join(out, 'shots'), say);
