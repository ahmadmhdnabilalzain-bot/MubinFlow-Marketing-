// A service process that is killed when its Nth run begins, with the
// other runs of the batch inside their work: the folder is left as a
// crash leaves it.
import path from "node:path";
import { createService } from "../src/service";
import { fileRecords } from "../src/records";
import { pilotHost } from "../src/pilot-host";
import { addClient, fakeJobs, open, scripted } from "./kit";

const [folder, killAt] = process.argv.slice(2) as [string, string];
let n = 0;
const inner = scripted();
const p = await open({ folder, leaseSeconds: 60, parallel: 4,
  session: (t) => {
    n += 1;
    const here = n;
    const real = inner(t);
    return { run: async (r) => {
      await new Promise((x) => setTimeout(x, 200));
      if (here === Number(killAt)) process.kill(process.pid, "SIGKILL");
      return real.run(r);
    } };
  } });
await addClient(p, "demo-bakery");
const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
  records: fileRecords(path.join(folder, "service")),
  settings: { leaseSeconds: 60, perClient: 4 } });
console.log(JSON.stringify(await s.tick()));
await p.close();
