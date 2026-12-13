// The logo part of the gate: the machine stranger test. A guide task
// is part of the pass only where a guide was given.
import { strangerTest } from "@payroll/marketing-stranger-test";
import type { GatePiece, GatePorts, GateRecord } from "./gate-types";

/** Runs the stranger test on a logo; returns its record. */
export async function gateLogo(p: GatePiece, g: GatePorts):
  Promise<GateRecord> {
  const at = (g.now ?? (() => new Date()))().toISOString();
  if (!p.svg || !p.brief) {
    return { check: "stranger-test", at, verdict: "unsure",
      summary: "the logo's artwork or brief is missing" };
  }
  const r = await strangerTest({ svg: p.svg, brief: p.brief,
    ...(g.session ? { session: g.session } : {}),
    ...(g.model ? { model: g.model } : {}),
    ...(g.readBack ? { readBack: g.readBack } : {}) });
  const own = r.checks.filter((c) => c.id !== "guide");
  const verdict = own.some((c) => c.verdict === "failed") ? "failed"
    : own.every((c) => c.verdict === "passed") ? "passed" : "unsure";
  const bad = own.filter((c) => c.verdict !== "passed")
    .map((c) => `${c.title}: ${c.summary}`);
  return { check: "stranger-test", at, verdict,
    summary: bad.length ? bad.join("; ") : "every blind check passed" };
}
