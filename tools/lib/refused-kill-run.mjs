// One process on a held picture's order, with a fake seller and stand-in
// seats: `node --import tsx refused-kill-run.mjs <root> <killAt> <what>`,
// what = press, release, make or held. It dies at its Nth write.
import './ts-load.mjs';
import { killAt, real, writes } from './paid-kill-fs.mjs';
import { orderAt } from './refused-order-testkit.mjs';

const [root, at, what] = process.argv.slice(2);
killAt(root, Number(at));
const o = orderAt(root);
const out = { ok: true };
try {
  if (what === 'press') await o.press('p1');
  if (what === 'release') out.released = await o.release();
  await o.make('p1');
} catch (e) {
  Object.assign(out, { ok: false, why: String(e?.message ?? e) });
}
real.writeSync(1, `\n@@${JSON.stringify({ ...out, writes: writes() })}\n`);
process.exit(0);
