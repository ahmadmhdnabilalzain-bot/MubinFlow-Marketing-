// An intake the client left holds nothing but its own order, however
// long it lies there, and nothing closes it in the client's place.
import { describe, expect, it } from "vitest";
import {
  marketingIntakeJudged, marketingOpenJob, marketingTalkHold,
} from "../../../src/marketing";
import { marketingTalksTakeUp }
  from "../../../src/marketing/services/talks-take-up";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-26T09:00:00.000Z";
const LATER = "2027-03-26T09:00:00.000Z";

describe("an intake the client left", () => {
  it("holds its own order and no other, months later", async () => {
    const r = await m2aRig();
    const store = r.ports.store;
    const env = { store, now: () => AT };
    await store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0007", strict: false, createdAt: AT });
    const job = async (order: string) => {
      const j = await marketingOpenJob(env, { client: CLIENT,
        kind: "website", title: "Site", order,
        by: { kind: "agent", id: "operations-manager" } });
      if (!j.ok) throw new Error(j.message);
      return j.job.number;
    };
    const left = await job("ord-1");
    const other = await job("ord-2");
    await marketingIntakeJudged(store, { draft: "{}", work: {}, client: CLIENT,
      order: "ord-1",      enough: false, gaps: ["no audience"], at: AT });
    expect(await marketingTalksTakeUp(store, CLIENT, LATER)).toBe(0);
    expect(await marketingTalkHold(store, CLIENT, other)).toBeNull();
    expect(await marketingTalkHold(store, CLIENT, left))
      .toContain("not confirmed");
    // an order road, which has no job number, is let by the same way
    expect(await marketingTalkHold(store, CLIENT, undefined, "ord-2"))
      .toBeNull();
    expect(await marketingTalkHold(store, CLIENT, undefined, "ord-1"))
      .toContain("not confirmed");
  });
});
