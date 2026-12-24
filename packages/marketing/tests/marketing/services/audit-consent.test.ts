// Audit: what the client chooses and ends stays chosen and ended.
import { describe, expect, it } from "vitest";
import { marketingSetup, marketingSwitches } from "../../../src/marketing";
import { rig, uid } from "./kit";
import { peopleRig, plannedRig } from "./people-kit";

const rows = async (r: any, col: string) =>
  ((await r.host.ports.store.list(r.client, col)) as any).records
    .map((x: any) => x.record);

describe("ending 'let the expert decide'", () => {
  it("ends the running choice, not only an older, lapsed one", async () => {
    const r: any = await rig();
    const sw = marketingSwitches(r.ports as any);
    const who = { session: r.owner, client: r.client };
    await sw.chooseExpert({ ...who, end: "2026-12-08" });
    r.host.test.clock.set("2026-12-20T06:00:00.000Z");
    const b: any = await sw.chooseExpert({ ...who, end: "2026-12-31" });
    expect(b.ok).toBe(true);
    const e: any = await sw.endExpert(who);
    expect(e).toMatchObject({ ok: true, already: false, choice: b.choice });
    const live = (await rows(r, "expert-choice"))
      .filter((x: any) => x.status === "active");
    expect(live).toEqual([]);
  });
});

describe("who handles replies", () => {
  it("goes to the agents again after going back to the client", async () => {
    const r: any = await plannedRig();
    const set = (v: string) => r.switches.setReplies({ session: r.owner,
      client: r.client, replies: v });
    await set("agents");
    await set("client");
    const again = await set("agents");
    expect(again).toMatchObject({ ok: true });
    const on = (await rows(r, "standing-release")).filter((x: any) =>
      x.kind === "reply-rules" && x.status === "active");
    expect(on).toHaveLength(1);
  });
});


describe("the scope after a set-up step", () => {
  it("keeps the website the client has paid for", async () => {
    const r: any = await peopleRig();
    const store = r.host.ports.store;
    await store.create(r.client, "service-order", { id: uid(5),
      client: r.client, route: "website", state: "paid", inquiry: "brief-1",
      roundsUsed: 0, changes: [], openedAt: "2026-12-06T06:00:00Z",
      estimate: { sheetDate: "2026-12-01", rateDate: "2026-12-06",
        price: "1500.00", roundsSold: 2,
        lines: [{ label: "pages", count: 3 }] },
      charge: uid(55), paidAt: "2026-12-06T06:00:00Z",
      terms: { version: "svc-1", wordingHash: "a".repeat(64),
        by: { userId: "u-owner", name: "Owner", role: "client-owner" },
        at: "2026-12-06T06:00:00Z" } });
    await marketingSetup(r.ports).saveContentChoice({ session: r.owner,
      client: r.client, choice: { mode: "experts" } });
    const scope = (await rows(r, "scope"))
      .find((x: any) => x.period === "2026-12-01-31d");
    expect(scope.inScope).toContain("website");
  });
});
