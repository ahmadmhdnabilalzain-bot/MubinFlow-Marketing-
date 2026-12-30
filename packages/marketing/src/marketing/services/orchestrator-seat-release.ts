// A release the document's own seat makes (LEDGER 4qp, 4rd): where the
// lifecycle names an agent seat as the releaser, the walk makes the
// release move itself, as that seat, once the document is signed off.
// No agent run is made for it (no tool of a run releases a document)
// and no person is waited for. A refusal is told as a stopped step,
// never left silent.
import {
  marketingApplyMove, marketingIsAgentName, type MarketingStep,
} from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { marketingFindDocument } from "./queue-docs";
import type { MarketingView } from "./orchestrator-facts";
import { marketingTx } from "./queue-seat";
import { marketingAboutDocument, marketingTalkShut } from "./talk-door";
import type { MarketingActPorts } from "./queue-types";

/** The steps a seat releases itself: a release whose releaser is an
 * agent seat. */
export const marketingIsSeatRelease = (s: MarketingStep) =>
  s.kind === "release" && marketingIsAgentName(String(s.by));

/** Makes each seat release; how many were made, and what was refused. */
export async function marketingSeatReleases(
  p: Pick<MarketingActPorts, "store">, v: MarketingView,
  steps: readonly MarketingStep[],
): Promise<{ released: number;
  refused: { task: string; why: string }[] }> {
  const out = { released: 0, refused: [] as { task: string;
    why: string }[] };
  for (const step of steps.filter(marketingIsSeatRelease)) {
    const r = await marketingTx(p.store, v.client, async (s) => {
      const found = await marketingFindDocument(s, v.client, step);
      if (!found.ok) return found;
      const d = found.found.record;
      // held by a talk: the step stays, and goes at a later walk
      if (await marketingTalkShut(s, v.client, marketingAboutDocument(d))) {
        return marketingOk({ held: true });
      }
      const m = marketingApplyMove(d.envelope, { kind: "release",
        by: String(step.by), date: v.today, level: v.level },
      { today: v.today, major: v.major, newerSignedOff: false });
      if (!m.ok) return { ok: false as const, code: "rule-refused",
        message: m.message };
      const w = await s.replace(v.client, "document",
        { ...d, envelope: m.envelope }, found.found.version);
      return w.ok ? marketingOk({}) : { ok: false as const,
        code: "store-failed", message: w.message };
    });
    if (r.ok && (r as { held?: true }).held) continue;
    if (r.ok) out.released += 1;
    else out.refused.push({ task: `${step.artifact}/${step.version}`,
      why: `the ${String(step.by)} seat could not release it: ${
        r.message}` });
  }
  return out;
}
