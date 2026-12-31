// The walked site step: the one module a built page needs is written,
// reviewed and filed. Only the browser check of the page is a stand-in.
import { LIVE } from '../lib/website-order.mjs';
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { loopConfig } from '../lib/gen-loop-config.mjs';
import { checkWithModules } from '../lib/own-module-step.mjs';

const CODE = "export default function mount() { document.title = 'x'; }";
const PLAN = { plan: {}, needsModule: [{ what: 'a lamp' }],
  behaviours: [] };

export const fix = () => ({ draft: '', answers: [
  { has: 'Write one TypeScript module',
    say: JSON.stringify({ code: CODE, words: 'Changed.' }) },
  { has: 'You did not write this module',
    // the talk's yes is read from the reviewer's own words
    say: '{"score":95,"adjustments":[],"words":"It holds as written."}' }] });

export default async function site({ root }) {
  const dir = path.join(root, 'site');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'index.html');
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, '<html><body></body></html>');
  }
  // the sector guides of this order
  process.env.MF_ORDER_FILE = path.join(root, 'order.json');
  fs.copyFileSync(new URL(`../../${LIVE}/order.json`,
    import.meta.url), process.env.MF_ORDER_FILE);
  const c = loopConfig();
  const faults = await checkWithModules({ jobNumber: 'INT-walk', order: {} },
    { catalogueRoot: dir, jobsRoot: path.join(root, 'jobs'),
      interact: async () => [],
      loop: { ...c, reviewHold: { ...c.reviewHold, held: false,
        lifts: [] } } }, PLAN, file, dir);
  if (faults.length) throw new Error(faults.join('; '));
}
