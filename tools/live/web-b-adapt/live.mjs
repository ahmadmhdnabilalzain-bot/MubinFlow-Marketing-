// Live proof of W-WEB-ADAPT (LEDGER 4kg, 4vy): one stand-in UAE order
// through the flow's own build step; the concept names loader-intro and
// keys-scroll, and the maker (a real Sonnet call on the session, 4us)
// places them. Review held (4ts). Nothing is a client's.
//   node --import tsx tools/live/web-b-adapt/live.mjs <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from '../../lib/claude-ask.mjs';
import { makersFor } from '../../lib/website-makers.mjs';
import { websiteOrderPort } from '../../lib/website-order-port.mjs';
import { summaryOf } from '../../lib/web-assemble.mjs';
import { config as loopOf, stepAsk } from '../../lib/gen-loop-testkit.mjs';
import { seedOrder, standInPicture } from '../web-assemble/seed.mjs';
import { INTAKE, STAND_IN } from '../web-media/stand-in.mjs';

const out = path.resolve(process.argv[2] ?? 'lab/reach/web-b-adapt/run');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
process.env.SEO_GEO_VITALS = process.env.SEO_GEO_VITALS ?? 'off';
const say = (s) => process.stdout.write(`${s}\n`);

const CONCEPT = { id: 'c1', name: 'The burner, in order',
  centralIdea: 'Show the blend as a calm, ordered reveal.',
  palette: ['1B1613', 'EFE6D8', 'B9863F'], layout: ['header with the '
    + 'wordmark Dar Al Oud', 'hero', 'the blend', 'the house'],
  heroTreatment: 'Place the block loader-intro once, near the top, with '
    + 'one line of the page\'s own words as its fallback (it counts the '
    + 'order\'s picture file at the foot of the screen). In the blend '
    + 'section place the block keys-scroll: a heading with id "blend-h" '
    + 'and a paragraph with class "blend-p", each given three or more '
    + 'stops on one shared anchor named "reveal" (for example opacity '
    + 'and translateY), inside the mount. No block is placed twice.',
  lookAndFeel: 'Deep brown, paper tones, one brass accent; quiet motion, '
    + 'large type.' };

const file = seedOrder(out, { intake: INTAKE, concept: CONCEPT,
  standIn: STAND_IN });
const picture = await standInPicture(out, 'dar-oud-burner.png');
const flow = await import('../../visual-flow.mjs');
const makers = makersFor({ live: true, ask: stepAsk(claudeAsk),
  loop: loopOf(false), jobsRoot: path.join(out, 'jobs'),
  blocks: summaryOf(), assets: [picture], origin: STAND_IN.origin,
  now: '2026-12-21' });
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
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
for (const id of ['loader-intro', 'keys-scroll']) {
  say(`${id}: placed ${new RegExp(`data-mf-block="${id}"`).test(html)}`);
}
say(`build dir: ${dir}`);
