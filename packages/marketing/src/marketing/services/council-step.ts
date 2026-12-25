// The council step of a client job on the host (LEDGER 4lm steps 3 and
// 4, 4lc): the same path as the flow tool. It runs the council on the
// job's signed intake and files the council-record as a version of the
// job, only for an accepted run. A refused council files nothing, so
// the concept step, which needs the council-record, cannot start.
import type { MarketingCouncilInput } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import { marketingGulfDate } from "../ports/clock";
import { marketingSaveVersion, type MarketingJobEnv } from "./job";
import { marketingCouncilRecordBody } from "./council-record";
import { orderPaid } from "@payroll/engine/marketing";
import { marketingOrderFacts } from "./job-delivery";
import { marketingRunCouncil } from "./council-run";
import type {
  MarketingCouncilMember, MarketingCouncilOptions,
} from "./council-types";

type By = Parameters<typeof marketingSaveVersion>[1];
export type MarketingCouncilStepIn = {
  client: string; jobNumber: string; input: MarketingCouncilInput;
  members: MarketingCouncilMember[]; options?: MarketingCouncilOptions;
  /** The version of the signed client-brief the council read. */
  briefVersion: number;
  /** For a test: another way to run the council. */
  run?: typeof marketingRunCouncil;
};

/** Runs the council for a client job and files its record. */
export async function marketingRunCouncilStep(env: MarketingJobEnv,
  by: By, i: MarketingCouncilStepIn):
  Promise<MarketingAnswer<{ costUsd: number; key: string }, string>> {
  if (i.input.job !== i.jobNumber) {
    return marketingRefuse("wrong-job", "the council input is for "
      + `${i.input.job}, not ${i.jobNumber}`);
  }
  // LEDGER 4re: no concept work starts on an unpaid order
  const pay = await marketingOrderFacts(env.store, i.client, i.jobNumber);
  const paid = orderPaid(pay.order, pay.orders);
  if (!paid.ok) return marketingRefuse("unpaid", paid.reason);
  const had = await env.store.list(i.client, "document", (x) =>
    x.jobNumber === i.jobNumber && x.envelope.artifact === "council-record");
  if (!had.ok) return had;
  if (had.records.length > 0) {
    return marketingRefuse("council-done",
      "the council has already run for this job");
  }
  const run = await (i.run ?? marketingRunCouncil)(i.input, i.members,
    i.options);
  if (run.status !== "accepted") {
    return marketingRefuse(run.status === "held" ? "council-held"
      : "council-refused", run.refusedWhy ?? "refused");
  }
  const saved = await marketingSaveVersion(env, by, {
    client: i.client, jobNumber: i.jobNumber,
    envelope: { artifact: "council-record", client: i.client, version: 1,
      date: marketingGulfDate(env.now()), author: "creative-director",
      status: "draft", builtFrom: [{ artifact: "client-brief",
        version: i.briefVersion }], reviews: [], openItems: [],
      handOff: [{ to: "generation-specialist",
        next: "turns the five into prompts" },
      { to: "marketing-strategist", next: "reads the sector notes" },
      { to: "quality-reviewer", next: "reviews the record" }] },
    body: marketingCouncilRecordBody(run) });
  return saved.ok ? marketingOk({ costUsd: run.costUsd, key: saved.key })
    : saved;
}
