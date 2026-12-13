// The blind reader's step for a preflight run that came back `read`.
// A read finding is one that wording alone can settle: a disclosure far
// down a post, a banned-sector exception, a restricted topic, terms
// past their date. The reader is a port (a blind model session behind
// it, with recorded answers in tests). It can clear a finding or leave
// it held; unsure, a failed answer and a throw are all a hold. Nothing
// here asks a person.
import type {
  MarketingGateResult, MarketingPreflightFinding,
} from "./preflight-common";

export type PreflightRead = {
  gate: string; rule: string; reason: string; excerpt: string;
};
export type PreflightRuling = { clear: boolean; why: string };
/** The reader: given one finding, rules on it; may throw. */
export type PreflightReader = (q: PreflightRead) =>
  Promise<PreflightRuling>;

export type PreflightReadRecord = PreflightRead & PreflightRuling;
export type PreflightReadResult = {
  outcome: "pass" | "hold"; readings: PreflightReadRecord[];
  held: MarketingPreflightFinding[];
};

/** Rules on every read finding; passes only when all are cleared and
 * no gate holds. A hold anywhere stands, unread. */
export async function marketingPreflightRead(
  run: { outcome: "pass" | "hold" | "read"; gates: MarketingGateResult[] },
  reader: PreflightReader): Promise<PreflightReadResult> {
  const readings: PreflightReadRecord[] = [];
  const held: MarketingPreflightFinding[] = [];
  if (run.gates.some((g) => g.outcome === "hold")) {
    const f = run.gates.filter((g) => g.outcome === "hold")
      .flatMap((g) => g.findings);
    return { outcome: "hold", readings, held: f };
  }
  for (const g of run.gates) {
    for (const f of g.findings) {
      if (g.outcome !== "read") continue;
      const q = { gate: g.gate, rule: f.rule, reason: f.reason,
        excerpt: f.place?.excerpt ?? "" };
      const r = await reader(q).catch((e: unknown): PreflightRuling => ({
        clear: false, why: e instanceof Error ? e.message : "no answer" }));
      readings.push({ ...q, ...r });
      if (!r.clear) held.push({ ...f, reason: `${f.reason} Held: ${r.why}` });
    }
  }
  return { outcome: held.length === 0 ? "pass" : "hold", readings, held };
}
