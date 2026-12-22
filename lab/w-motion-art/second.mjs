// A second client, invented, from another sector: the same form, its own
// direction from the seat, and style frames from the studio's own route.
// Run: node --import tsx lab/w-motion-art/second.mjs <work folder>
import '../../tools/lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from '../../tools/lib/claude-ask.mjs';
import { artComposition, assetsOf } from '../../tools/lib/social-art.mjs';
import { directionFor } from '../../tools/lib/social-art-direction.mjs';
import { artScript, artShape } from '../../tools/lib/social-art-story.mjs';
import { stillsOf } from '../../tools/lib/social-motion.mjs';
import { withUsage } from '../../tools/lib/usage.mjs';

const work = process.argv[2];
const beat = (words, show) => ({ words, show });
const names = (...x) => x.map((name) => ({ name }));
const story = { beats: [
  beat('Your job sheets never met your calls.', { kind: 'systems',
    systems: names('Call log', 'Job sheets', 'Stock', 'Invoices', 'Vans') }),
  beat("You're the messenger.", { kind: 'chat', who: 'Client',
    messages: [{ side: 'them', text: 'When is the technician coming?' }] }),
  beat('Now they talk.', { kind: 'systems', systems: names('Call log',
    'Job sheets', 'Stock', 'Invoices', 'Vans'),
  one: { name: 'Qaswa Cooling' } }),
  beat('Your client sees it.', { kind: 'app', title: 'Your visit',
    items: ['Booked', 'On the way'] }),
  beat('No more messengers.', { kind: 'end', action: 'Book a visit' })] };
const brand = { name: 'Qaswa Cooling', product: 'AC maintenance, Sharjah',
  sector: 'air conditioning maintenance in Sharjah',
  colours: { ground: '#eef6f7', ink: '#0d2b33', accent: '#b4470f' } };

if (!artShape(story)) throw new Error('not the arc');
const script = artScript(story, brand);
const ask = (call) => withUsage({ job: 'INT-motion-art-lab',
  root: path.join(work, 'jobs'), role: 'graphic-designer',
  service: 'social-content', step: 'social-art-direction' },
() => claudeAsk(call));
// a direction already filed for this run is drawn again, not bought again
const filed = path.join(work, 'second-direction.json');
const got = fs.existsSync(filed) ? JSON.parse(fs.readFileSync(filed, 'utf8'))
  : await directionFor({ script, brand, ask });
fs.mkdirSync(work, { recursive: true });
fs.writeFileSync(path.join(work, 'second-direction.json'),
  JSON.stringify(got, null, 1));
const assets = await assetsOf(got.direction);
try {
  const comp = await artComposition({ d: got.direction, s: script }, assets);
  const last = comp.canvas.frames - 1;
  const at = [0.12, 0.38, 0.6, 0.97].map((k) => Math.round(k * last) / 30);
  (await stillsOf(comp, at)).forEach((png, i) => fs.writeFileSync(
    path.join(work, `second-${i + 1}.png`), png));
} finally { assets.drop(); }
console.log(got.by, got.tries);
