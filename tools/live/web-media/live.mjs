// Live proof of R2B-media (LEDGER 4kg, 4vy): one stand-in UAE order
// through the flow's own build step, as tools/web-assemble-live.mjs
// does, with the order's own model, film, clip and picture. The draft
// is a real Sonnet call on the session (4us); the review is held (4ts).
//   node --import tsx tools/live/web-media/live.mjs <out-dir>
import '../../lib/gate-testkit.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from '../../lib/claude-ask.mjs';
import { makersFor } from '../../lib/website-makers.mjs';
import { websiteOrderPort } from '../../lib/website-order-port.mjs';
import { summaryOf } from '../../lib/web-assemble.mjs';
import { config as loopOf, stepAsk } from '../../lib/gen-loop-testkit.mjs';
import { seedOrder, standInPicture } from '../web-assemble/seed.mjs';
import { measure } from '../web-assemble/measure.mjs';
import { putFiles } from './order.mjs';
import { INTAKE, CONCEPT, STAND_IN } from './stand-in.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/reach/web-media/run');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
process.env.SEO_GEO_VITALS = process.env.SEO_GEO_VITALS ?? 'off';
const say = (s) => process.stdout.write(`${s}\n`);

const file = seedOrder(out, { intake: INTAKE, concept: CONCEPT,
  standIn: STAND_IN });
const picture = await standInPicture(out, 'dar-oud-burner.png');
const made = path.join(out, 'files');
fs.mkdirSync(made);
await putFiles(made);
const pick = (...p) => p.map((x) => path.join(made, x));
const assets = [picture, ...pick('models/explode.glb', 'models/phone.glb',
  'media/loop.mp4', 'media/film')];
const flow = await import('../../visual-flow.mjs');
const makers = makersFor({ live: true, ask: stepAsk(claudeAsk),
  loop: loopOf(false), jobsRoot: path.join(out, 'jobs'),
  blocks: summaryOf(), assets, origin: STAND_IN.origin, now: '2026-12-21' });
const port = websiteOrderPort(STAND_IN.client, { [STAND_IN.client]: file },
  flow, false, makers);
const c = STAND_IN.client;
say(`state before: ${JSON.stringify(await port.state(c, c))}`);
say(`spend: ${JSON.stringify(await port.maySpend(c, c, 'website-build'))}`);
const ran = await port.run(c, c, 'website-build');
say(`run: ${JSON.stringify(ran).slice(0, 600)}`);
say(`state after: ${JSON.stringify(await port.state(c, c))}`);
const order = JSON.parse(fs.readFileSync(file, 'utf8'));
const rec = order.records.findLast((r) => r.artifact === 'website-build');
if (!rec) process.exit(1);
say(`record: ${JSON.stringify({ assembled: rec.assembled, layer: rec.layer,
  costUsd: rec.costUsd, model: rec.model })}`);
const dir = path.resolve(path.dirname(file), rec.buildDir);
await measure(dir, path.join(out, 'shots'), say, { visit: true });
