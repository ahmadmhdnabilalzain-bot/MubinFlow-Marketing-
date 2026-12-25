// The scripted agent's own word on each document its task uses, which a
// hand-in carries (channel `hand-over` of org/talk-channels.json).
import { MARKETING_ARTIFACTS, type MarketingTask } from "@payroll/contract";
import type { MarketingScript } from "../../../src/marketing";

const HAND_IN = ["artifact_submit", "signoff_decide", "review_record",
  "release_request", "meeting_close", "meeting_contribute", "task_update",
  "artifact_patch"];

const makerOf = (artifact: string) =>
  MARKETING_ARTIFACTS.find((a) => a.id === artifact)?.producer;

export const usedRows = (t: MarketingTask) => (t.builtFrom ?? [])
  .filter((b, i, all) => b.artifact !== t.artifact
    && makerOf(b.artifact) !== t.agent && all.findIndex((x) =>
    x.artifact === b.artifact && x.version === b.version) === i)
  .map((ref) => ({ ref, words: `I make my ${t.artifact} from what `
    + `${ref.artifact} ${ref.version} states.` }));

export function withUsed(t: MarketingTask,
  script: MarketingScript | undefined): MarketingScript | undefined {
  const used = usedRows(t);
  if (!script || used.length === 0) return script;
  return { ...script, calls: script.calls.map((c) =>
    HAND_IN.includes(c.tool)
      ? { ...c, input: { ...c.input as object, used } } : c) as
      MarketingScript["calls"] };
}
