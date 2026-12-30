// A change asked and the developer's step are filed together or not at
// all: a round with no step would refuse every later ask.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustmentAsked, marketingMemoryStore, marketingOpenJob,
  marketingRefuse, type MarketingStore,
} from "../../src/marketing";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { createCited } from "./services/inputs-kit";

const C = "rimal-cafe";
const client = { kind: "client", id: "owner" } as const;

/** A store that refuses the first step record it is given. */
function refusingOneStep(inner: MarketingStore): MarketingStore {
  let refused = false;
  return { ...inner, transaction: (c, work) =>
    inner.transaction(c, (tx) => work({ ...tx,
      create: ((cl, collection, rec) => {
        if (collection === "step-record" && !refused) {
          refused = true;
          return Promise.resolve(marketingRefuse("store-failed", "down"));
        }
        return tx.create(cl, collection, rec);
      }) as typeof tx.create })) };
}

async function world() {
  const store = marketingMemoryStore();
  const now = () => "2026-12-16T09:00:00.000Z";
  await store.create("operator-own", "client-number",
    { client: "operator-own", n: 42, owner: C, at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob({ store, now }, { client: C,
    kind: "website", title: "Site",
    by: { kind: "agent", id: "operations-manager" } });
  const job = j.ok ? j.job.number : "";
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await createCited(store, C, { client: C, jobNumber: job,
    envelope: { ...base, client: C, version: 40, status: "signed-off",
      signOff: { by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  return { store, now, job };
}

describe("asking a change", () => {
  it("leaves no round behind when the step cannot be filed", async () => {
    const w = await world();
    const env = { store: refusingOneStep(w.store), now: w.now };
    const ask = () => marketingAdjustmentAsked(env, C, w.job, client,
      "Make the phone number larger");
    expect((await ask()).ok).toBe(false);
    const rounds = await w.store.list(C, "job-adjustment");
    expect(rounds.ok && rounds.records).toEqual([]);
    const again = await ask();
    expect(again.ok && again.round).toBe(1);
    const steps = await w.store.list(C, "step-record");
    expect(steps.ok && steps.records.length).toBe(1);
  });
});
