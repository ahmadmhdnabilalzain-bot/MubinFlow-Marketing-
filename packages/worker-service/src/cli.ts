// Runs the service over a run folder until stopped (SIGINT or SIGTERM).
// The model's sign-in reaches the runner through its own short list.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openPilot } from "@payroll/marketing-pilot";
import { fileRecords } from "./records";
import { createService } from "./service";
import { pilotHost } from "./pilot-host";
import { claudeSeatDrafter } from "./support-draft";
import { marketingAnswerSupport } from "@payroll/marketing/marketing";

const folder = process.argv[2] ?? process.env["MARKETING_SERVICE_FOLDER"];
if (!folder) {
  console.error("usage: serve <run folder>");
  process.exit(2);
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const o = await openPilot({ folder, root,
  ...(process.env["MARKETING_PILOT_CLAUDE"]
    ? { claude: process.env["MARKETING_PILOT_CLAUDE"] } : {}) });
if (!o.ok) {
  console.error(o.message);
  process.exit(2);
}
const host = pilotHost(o.pilot);
const draft = claudeSeatDrafter(root, path.join(folder, "jobs"));
const s = createService({ host,
  records: fileRecords(path.join(folder, "service")),
  support: (at) => marketingAnswerSupport({ store: host.ports.store,
    now: () => at }, draft),
  log: (l) => console.log(l) });
const stop = new AbortController();
for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => stop.abort());
}
console.log(`service ${s.owner} started over ${folder}`);
await s.run(stop.signal);
await o.pilot.close();
