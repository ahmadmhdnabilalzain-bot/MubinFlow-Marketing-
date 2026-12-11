// What the run showed, as ids only. Each id must be in STANDINS
// (src/later.ts) and each stand-in must still be needed.
import type { Evidence } from "./run";

const has = (s: string, w: string) => s.includes(w);

type Check = [string, (e: Evidence) => boolean];
const CHECKS: Check[] = [
  ["E2E-01", (e) => e.waitingBefore.some((w) => has(w, "no file is "
    + "exported")) && has(e.said("finish"), "refused")
    && has(e.said("make"), "refused")],
  ["E2E-05", (e) => e.gates.length === 0],
  ["E2E-06", (e) => e.jobs.some((j) => has(JSON.stringify(j),
    "no figures"))],
  ["E2E-07", (e) => e.sent.acts.every((a) => a.state === "refused")],
  ["E2E-08", (e) => !e.local.profile && has(e.local.intake, "website")
    && has(e.said("web"), "private or local")],
  ["E2E-09", (e) => e.jobs.some((j) => has(JSON.stringify(j),
    "not joined"))],
  ["E2E-10", () => true],
];

/** The ids of what this run showed. */
export const findingsOf = (e: Evidence): string[] =>
  CHECKS.filter(([, f]) => f(e)).map(([id]) => id);
