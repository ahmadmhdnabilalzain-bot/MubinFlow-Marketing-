// A process that drives a run folder and is killed at the start of
// its Nth agent run, so the folder is left as a crash leaves it.
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { ROOT, decisionsOf, scripted, pinnedClock }
  from "./kit";

const [folder, killAt] = process.argv.slice(2) as [string, string];
let n = 0;
const inner = scripted();
const o = await openPilot({ folder, root: ROOT,
  clock: pinnedClock(), leaseSeconds: 5,
  session: (t) => {
  n += 1;
  const here = n;
  const real = inner(t);
  return { run: async (r) => {
    if (here === Number(killAt)) {
      await r.dispatch("artifact_read", { client: t.client,
        artifact: "client-brief", version: 1 });
      process.kill(process.pid, "SIGKILL");
    }
    return real.run(r);
  } };
} });
if (!o.ok) { console.log(o.message); process.exit(2); }
const stop = await drive(o.pilot, decisionsOf());
console.log(JSON.stringify({ state: stop.state }));
await o.pilot.close();
