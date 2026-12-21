// Live proof of W-CAP-WEB-ORDERS (LEDGER 4vy, 4kg): one stand-in UAE
// website order through the flow's own port at its build step, with a
// real Sonnet call on the session (4us) for the draft and the review
// held (4ts), as tools/web-assemble-live.mjs does; the concept asks
// for blocks no order had placed. Then the page is measured.
//   node --import tsx tools/web-orders-live.mjs <set> <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { makersFor } from './lib/website-makers.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { config as loopOf, stepAsk } from './lib/gen-loop-testkit.mjs';
import { seedOrder } from './live/web-assemble/seed.mjs';
import { measure } from './live/web-assemble/measure.mjs';
import { SETS } from './live/web-orders/sets.mjs';
import { media, pictures } from './live/web-orders/files.mjs';

const [name = 'fx', dest] = process.argv.slice(2);
const set = SETS[name];
const out = path.resolve(dest ?? `lab/cap/web-orders/${name}`);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'order'), { recursive: true });
process.env.SEO_GEO_VITALS = process.env.SEO_GEO_VITALS ?? 'off';
const say = (s) => process.stdout.write(`${s}\n`);

const file = seedOrder(out, { intake: set.intake, concept: set.concept,
  standIn: set.standIn });
const dir = path.join(out, 'order');
const slug = set.standIn.client.replace('stand-in-', '');
const assets = [...await pictures(dir, slug, set.pictures),
  ...await media(dir, set.models, set.clips)];
// the picture step's record holds the first picture, as the real
// step files it: it is the page's social image (og:image)
const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
const pic = doc.records.find((r) => r.artifact
  === 'website-concept-pictures');
pic.files = [assets[0]];
fs.writeFileSync(file, JSON.stringify(doc));
const flow = await import('./visual-flow.mjs');
const makers = makersFor({ live: true, ask: stepAsk(claudeAsk),
  loop: loopOf(false), jobsRoot: path.join(out, 'jobs'), assets,
  origin: set.standIn.origin, now: '2026-12-21' });
const port = websiteOrderPort(set.standIn.client,
  { [set.standIn.client]: file }, flow, false, makers);
const c = set.standIn.client;
say(`set: ${name}; the concept asks for: ${set.blocks.join(', ')}`);
say(`state before: ${JSON.stringify(await port.state(c, c))}`);
say(`spend: ${JSON.stringify(await port.maySpend(c, c, 'website-build'))}`);
// a build the flow refuses (its SEO and GEO gates) is run again, as
// the order's lifecycle does; each try is shown
let ran;
for (let t = 1; t <= 3; t += 1) {
  ran = await port.run(c, c, 'website-build');
  say(`run ${t}: ${JSON.stringify(ran).slice(0, 800)}`);
  if (ran.ok) break;
}
say(`state after: ${JSON.stringify(await port.state(c, c))}`);
const order = JSON.parse(fs.readFileSync(file, 'utf8'));
const rec = order.records.findLast((r) => r.artifact === 'website-build');
if (!rec) process.exit(1);
say(`record: ${JSON.stringify({ assembled: rec.assembled, layer: rec.layer,
  costUsd: rec.costUsd, model: rec.model })}`);
const placed = rec.assembled?.blocks ?? [];
say(`placed: ${placed.join(', ')}`);
say(`not placed: ${set.blocks.filter((b) => !placed.includes(b)).join(', ')
  || 'none'}`);
await measure(path.resolve(path.dirname(file), rec.buildDir),
  path.join(out, 'shots'), say);
