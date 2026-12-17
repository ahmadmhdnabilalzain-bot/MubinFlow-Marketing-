// The real silence rule on a test clock: a preview left unanswered.
import {
  marketingSilenceVerdict as v,
} from "../../../packages/engine/src/marketing/silence.ts";
const T0 = Date.parse("2026-12-10T08:00:00Z");
const at = (h: number) => new Date(T0 + h * 3_600_000).toISOString();
const f = { artifact: "design-deliverable", step: "client-approve" as const,
  shownAt: at(0), regulated: false };
for (const [stage, set] of [["first", undefined], ["first", 6],
  ["final", undefined], ["final", 6]] as const) {
  for (const h of [23, 25, 47, 49]) {
    const r = v({ ...f, stage, ...(set ? { window: set } : {}),
      now: at(h) });
    console.log(`${stage} preview, client sets ${set ?? "nothing"}, `
      + `waited ${h} h ->`, r.approved ? `goes out (window ${r.window} h)`
      : `waits (${r.why})`);
  }
}
