// What the run showed, as ids only. Each id must be in STANDINS
// (src/later.ts) and each stand-in must still be needed.
import type { Evidence } from "./run";

const has = (s: string, w: string) => s.includes(w);
const arabic = (s: string) => /[؀-ۿ]/.test(s);

type Check = [string, (e: Evidence) => boolean];
const CHECKS: Check[] = [
  ["E2E-01", (e) => e.waitingBefore.some((w) => has(w, "no file is "
    + "exported")) && has(e.said("finish"), "refused")
    && has(e.said("make"), "refused")],
  ["E2E-02", (e) => e.reports.before.length === 0
    && e.reports.after.length > 0],
  ["E2E-03", (e) => e.first.ok && e.first.results.every((r) =>
    r.outcome === "held" && r.code === "no-limit-known")],
  ["E2E-04", (e) => !arabic(e.posts[0]?.words ?? "")
    && arabic(e.posts[1]?.words ?? "") && e.actions.every((a) =>
      a.payload?.type !== "post" || a.carriesArabic === false)],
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
