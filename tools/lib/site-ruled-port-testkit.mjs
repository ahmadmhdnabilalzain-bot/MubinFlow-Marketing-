// The website order's port on a ruled order, as the clock drives it, for
// tools/site-ruled-late.test.mjs: one look at where the order stands, then
// the build step. The build maker only says that it was called.
import fs from 'node:fs';
import { websiteOrderPort } from './website-order-port.mjs';
import { ARABIC_GATE, standInGate } from './arabic-headlines.mjs';

export async function walk({ file, order, make, log, lose }) {
  const id = order.orderId;
  const flow = { main: ([, , name]) => make(name) };
  const port = websiteOrderPort(order.client, { [id]: file }, flow, false, {
    [ARABIC_GATE]: standInGate, 'website-build': async () => {
      log.push({ step: 'build' });
      return { records: [] };
    } });
  const state = await port.state(order.client, id);
  const seen = JSON.parse(fs.readFileSync(file, 'utf8'));
  // the run stops here, between the take-back and the rebuild
  if (lose) return { state, seen };
  const ran = await port.run(order.client, id, 'website-build');
  return { state, seen, ran };
}
