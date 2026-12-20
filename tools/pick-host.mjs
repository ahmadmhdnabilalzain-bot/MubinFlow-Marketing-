// LEDGER 4ux: when the machine is loaded, new tasks go to sub sessions.
import os from 'node:os';
import { fileURLToPath } from 'node:url';

/** `session` when the 1-minute load is at or above the core count. */
export const pickHost = (load, cores) =>
  (load >= cores ? 'session' : 'subagent');

function main() {
  const load = os.loadavg()[0];
  const cores = os.cpus().length;
  console.log(pickHost(load, cores));
  console.log(`load ${load.toFixed(2)} cores ${cores}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
