import { describe, expect, it } from "vitest";
import {
  marketingSilenceSent, marketingSilenceSweep,
} from "../../../src/marketing";
import { marketingFlagId } from "@payroll/contract";
import { peopleRig, storePost } from "./people-kit";

type R = Awaited<ReturnType<typeof peopleRig>>;

/** A held post the client was shown, and whose hours have passed. */
async function waited(n: number, hold: (r: R, a: any) => Promise<void>) {
  const r = await peopleRig();
  const s = r.host.ports.store;
  const g: any = await s.get(r.client, "profile", r.client);
  expect((await s.replace(r.client, "profile", { ...g.record, regulated: {
    verdict: "not-regulated", value: false, source: "operator",
    sectors: [], decidedAt: "2026-12-05T09:00:00Z", earlier: "unsure",
    confirmedBy: { userId: "u-op-1", name: "Olu", role: "operator" } } },
  g.version)).ok).toBe(true);
  const a = await storePost(r, n, { state: "held" });
  await r.queue.list({ session: r.owner, client: r.client });
  await hold(r, a);
  r.host.test.clock.set("2026-12-07T10:00:00.000Z");
  const done = await marketingSilenceSweep(r.ports as any, r.client,
    r.host.test.clock.peek(), undefined);
  const now: any = await s.get(r.client, "action", a.id);
  return { r, a, done, now: now.record };
}

const flagged = async (r: R, a: any) => {
  const never = "pause-another-roles-channel";
  const subject = { type: "action" as const, id: a.id };
  expect((await r.host.ports.store.create(r.client, "flag", {
    client: r.client, id: marketingFlagId(r.client, subject, never),
    subject, never, raisedAt: "2026-12-06T08:00:00Z", route: "rule",
    evidence: ["seen"] })).ok).toBe(true);
};

const platformHold = async (r: R, a: any) => {
  const s = r.host.ports.store;
  const l: any = await s.list(r.client, "capability",
    (c) => c.platform === a.platform);
  expect(l.records.length).toBeGreaterThan(0);
  for (const c of l.records) {
    expect((await s.replace(r.client, "capability", { ...c.record,
      holderConfirmsEachPost: true }, c.version)).ok).toBe(true);
  }
};

describe("round 2: silence never stamps a piece that stays held", () => {
  it("releases a piece with nothing else against it", async () => {
    const x = await waited(1, async () => {});
    expect(x.done).toHaveLength(1);
  });
  for (const [name, hold, n] of [["a flag", flagged, 2],
    ["a platform hold", platformHold, 3]] as const) {
    it(`leaves a piece held for ${name} waiting`, async () => {
      const x = await waited(n, hold);
      expect(x.done).toEqual([]);
      expect(x.now.allowedBy.by).toBe("awaiting");
      expect(await marketingSilenceSent(x.r.host.ports.store, x.r.client))
        .toEqual([]);
    });
  }
  it("does not say a piece held afterwards went out", async () => {
    const x = await waited(4, async () => {});
    const s = x.r.host.ports.store;
    const g: any = await s.get(x.r.client, "action", x.a.id);
    expect((await s.replace(x.r.client, "action", { ...g.record,
      state: "held" }, g.version)).ok).toBe(true);
    expect(await marketingSilenceSent(s, x.r.client)).toEqual([]);
  });
});
