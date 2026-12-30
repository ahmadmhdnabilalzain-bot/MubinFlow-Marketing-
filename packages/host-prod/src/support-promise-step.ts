// The promise clock of support matters as a step of the runner: a day
// told to a client is watched here whether or not a worker runs.
import { marketingSupportPromises } from "@payroll/marketing/marketing";
import {
  claudeSeatDrafter,
} from "@payroll/marketing-worker-service";
import path from "node:path";
import type { ProdHost } from "./build";
import type { RunnerStep } from "./runner-steps";

export function supportPromiseStep(h: ProdHost): RunnerStep {
  const root = path.resolve(import.meta.dirname, "../../..");
  const draft = claudeSeatDrafter(root, process.env["MF_JOBS_ROOT"]
    ?? path.join(root, "jobs"), h.ports.store);
  return { id: "support-promise", agent: "account-manager",
    everyMs: 10 * 60_000, run: () =>
    marketingSupportPromises({ store: h.ports.store, now: h.time.iso },
      draft) };
}
