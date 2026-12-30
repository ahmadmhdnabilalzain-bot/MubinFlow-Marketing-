// An intake talk belongs to the order its chat is for: it holds that
// order's delivery and no other order of the same client.
import { describe, expect, it } from "vitest";
import {
  marketingIntakeJudged, marketingOpenJob, marketingTalkHold,
} from "../../../src/marketing";
import { marketingWatched }
  from "../../../src/marketing/services/intake-watch-talk";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-26T09:00:00.000Z";

async function world() {
  const r = await m2aRig();
  const env = { store: r.ports.store, now: () => AT };
  await r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: false, createdAt: AT });
  const job = async (order: string) => {
    const j = await marketingOpenJob(env, { client: CLIENT, kind: "website",
      title: "Site", order, by: { kind: "agent",
        id: "operations-manager" } });
    if (!j.ok) throw new Error(j.message);
    return j.job.number;
  };
  const held = (n: string) => marketingTalkHold(r.ports.store, CLIENT, n);
  return { r, job, held };
}

describe("an intake talk holds its own order only", () => {
  it("leaves the client's other order free", async () => {
    const { r, job, held } = await world();
    const one = await job("ord-1");
    const two = await job("ord-2");
    await marketingIntakeJudged(r.ports.store, { draft: "{}", work: {},
      client: CLIENT,
      order: "ord-1", enough: false, gaps: ["no audience"], at: AT });
    expect(await held(two)).toBeNull();
    expect(await held(one)).toContain("account-manager with client-onboarding");
  });
  it("holds its order once that has a job, opened after it", async () => {
    const { r, job, held } = await world();
    const two = await job("ord-2");
    await marketingIntakeJudged(r.ports.store, { draft: "{}", work: {},
      client: CLIENT,
      order: "ord-3", enough: false, gaps: ["no audience"], at: AT });
    expect(await held(two)).toBeNull();
    expect(await held(await job("ord-3"))).toContain("client-onboarding");
  });
  it("does the same for the live watch's talk", async () => {
    const { r, job, held } = await world();
    const one = await job("ord-1");
    const two = await job("ord-2");
    const out = await marketingWatched(r.ports.store, { refused: 0,
      cur: { client: CLIENT, order: "ord-1" } as never }, { ok: false,
      lost: false, reason: "it promised a price",
  words: "I have read it and this is my finding." } as never,
    "It costs 5.", AT);
    expect(out).toBe("again");
    expect(await held(two)).toBeNull();
    expect(await held(one)).toContain("account-manager");
  });
});
