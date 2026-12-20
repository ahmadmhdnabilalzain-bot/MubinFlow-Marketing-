// The live proof: real agents, run from their own files, against the
// in-memory host. Needs MARKETING_RUNNER_LIVE=1 and an output folder
// outside the repository (MARKETING_RUNNER_OUT, default
// /tmp/runner-proof). It is not part of `npm run check`.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marketingOrchestrator } from "@payroll/marketing/marketing";
import {
  createRunner, doorSession, sdkSession, storedServices,
} from "../src";
import { fileSink } from "./record";
import { m2aRig } from "../../marketing/tests/marketing/services/m2a-kit";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const OUT = process.env["MARKETING_RUNNER_OUT"] ?? "/tmp/runner-proof";
const LIMITS = { maxTurns: 40, maxSeconds: 600, maxCostMicros: 3_000_000 };

async function main() {
  if (process.env["MARKETING_RUNNER_LIVE"] !== "1") {
    console.log("skipped: set MARKETING_RUNNER_LIVE=1 to run live");
    return;
  }
  if (path.resolve(OUT).startsWith(ROOT)) {
    throw new Error("the output folder must be outside the repository");
  }
  const want = Number(process.argv[2] ?? "1");
  const r = await m2aRig();
  let n = 0;
  const sinkFor = () => fileSink(OUT, `run-${(n += 1)}`);
  const runner = {
    run: (c: string, i: Parameters<typeof r.ports.runner.run>[1]) =>
      createRunner({ root: ROOT, session: doorSession(sdkSession(
        process.env["MARKETING_RUNNER_CLAUDE"]), { estimateUsd: 0.3 }),
      sink: sinkFor(),
      limits: LIMITS, clock: r.ports.clock, ids: r.host.ids,
        services: storedServices(r.ports.store) }).run(c, i),
  };
  const orch = marketingOrchestrator({ ...r.ports, runner },
    { run: r.host.capabilities.run, tools: r.tools, meter: r.meter },
    { maxRuns: want });
  const w = await orch.runClient({ client: r.client,
    period: "2026-12-01-31d" });
  console.log(JSON.stringify(w, null, 1));
  const runs = await r.ports.store.list(r.client, "agent-run");
  console.log(JSON.stringify(runs.ok ? runs.records.map((x) => x.record)
    : runs, null, 1));
}
main().catch((e) => { console.error(e); process.exit(1); });
