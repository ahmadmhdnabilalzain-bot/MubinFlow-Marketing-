// One ask at the paid answer door in its own process:
// `node answer-cut.mjs <jobsRoot> <cut|well>`. `cut` dies with the ask out.
import fs from 'node:fs';
import path from 'node:path';
import { answered } from '../lib/paid-answers.mjs';
import { withUsage } from '../lib/usage.mjs';

const [root, how] = process.argv.slice(2);
const pay = async () => {
  fs.appendFileSync(path.join(root, 'asks'), 'x');
  if (how === 'cut') process.kill(process.pid, 'SIGKILL');
  return { result: 'a fine answer', total_cost_usd: 0, usage: {} };
};
let out;
try {
  await withUsage({ job: 'INT-cut', step: 'one', role: 'logo-designer',
    service: 'logo-and-identity', root },
    async () => {
      const got = await answered({ task: 'Name one bakery.' }, pay,
        () => true);
      got.accept();
    });
  out = { ok: true };
} catch (e) {
  out = { ok: false, why: e.message, held: Boolean(e.held) };
}
console.log(JSON.stringify(out));
