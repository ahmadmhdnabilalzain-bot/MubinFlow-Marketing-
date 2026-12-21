// Live order of the bake blocks (W-CAP-BUILD, LEDGER 4kg, 4vy): the R2
// stand-in order driven through the flow's own port at its build step,
// with a concept that asks for bake blocks. The draft and the shader
// are real Sonnet calls on the session (4us); the review is held (4ts).
//   node --import tsx tools/web-reach-bake-live.mjs <out-dir> <a|b>
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { makersFor } from './lib/website-makers.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { summaryOf } from './lib/web-assemble.mjs';
import { config as loopOf, stepAsk } from './lib/gen-loop-testkit.mjs';
import { measure } from './live/web-assemble/measure.mjs';
import { proof } from './live/web-reach-bake/proof.mjs';
import { seedBake, standInPicture, STAND_IN }
  from './live/web-reach-bake/seed.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/reach/bake/run');
const set = process.argv[3] ?? 'a';
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
process.env.SEO_GEO_VITALS = process.env.SEO_GEO_VITALS ?? 'off';
const say = (s) => process.stdout.write(`${s}\n`);

const picture = await standInPicture(out);
const { file, assets } = seedBake(out, set, picture);
const flow = await import('./visual-flow.mjs');
const makers = makersFor({ live: true, ask: stepAsk(claudeAsk),
  shaderAsk: claudeAsk, loop: loopOf(false),
  jobsRoot: path.join(out, 'jobs'), blocks: summaryOf(), assets,
  origin: STAND_IN.origin, now: '2026-12-21' });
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
const dir = path.resolve(path.dirname(file), rec.buildDir);
say(`build dir: ${path.relative(process.cwd(), dir)}`);
proof(dir, say);
await measure(dir, path.join(out, 'shots'), say);
