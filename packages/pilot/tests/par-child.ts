// A process that drives a run folder four at a time and is killed
// when its Nth run begins, with the other runs of the batch inside
// their work, so the folder is left as a crash leaves it.
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { ROOT, decisionsOf, pinnedClock }
  from "./kit";
import { newWatch, slowly } from "./par-kit";

const [folder, killAt] = process.argv.slice(2) as [string, string];
let n = 0;
const inner = slowly(newWatch(), 200);
const o = await openPilot({ folder, root: ROOT,
    clock: pinnedClock(), parallel: 4, leaseSeconds: 5,
  session: (t) => {
    n += 1;
    const here = n;
    const real = inner(t);
    return { run: async (r) => {
      if (here === Number(killAt)) {
        await new Promise((x) => setTimeout(x, 100));
        process.kill(process.pid, "SIGKILL");
      }
      return real.run(r);
    } };
  } });
if (!o.ok) { console.log(o.message); process.exit(2); }
const stop = await drive(o.pilot, decisionsOf());
console.log(JSON.stringify({ state: stop.state }));
await o.pilot.close();
