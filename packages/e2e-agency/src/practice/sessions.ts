// The two kinds of model session of a practice run, both on the meter:
// our own agent goes through the door with each seat's real knowledge;
// the played client, the writer and the judges are outsiders.
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  doorSession, outsiderSession, sdkSession, type ModelSession,
} from "@payroll/marketing-runner";
import { PRIVATE_DIR } from "../../../../tools/lib/practice-gate.mjs";
import { withUsage } from "../../../../tools/lib/usage.mjs";
import { spendMeter } from "./meter";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

/** `run` as one seat of the practice job, on one service. */
export const asSeat = <T>(role: string, service: string,
  run: () => Promise<T>): Promise<T> =>
  withUsage({ root: path.join(ROOT, PRIVATE_DIR, "usage"),
    job: "INT-practice", step: "intake-chat", role, service,
    preBrief: true }, run);

let meter: ReturnType<typeof spendMeter> | undefined;

/** The SDK under the one limit of this process: every paid session of a
 * practice run goes through it, and none starts without a limit. */
const limited = (): ModelSession => {
  meter ??= spendMeter(Number(process.env["PRACTICE_LIMIT_USD"]));
  return meter.capped(sdkSession());
};

/** Our own agent's session. */
export const insiderSession = (): ModelSession =>
  doorSession(limited(), { estimateUsd: 0.12,
    actions: ["client-message", "client-question"] });

/** The session of those outside the agency. Who they are matters to no
 * one: the door hands them nothing. */
export const outsiders = (): ModelSession => {
  const inner = outsiderSession(limited());
  return { run: (r) => asSeat("practice-outsider", "website",
    () => inner.run(r)) };
};
