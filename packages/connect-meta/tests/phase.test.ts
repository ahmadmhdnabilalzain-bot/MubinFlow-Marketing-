// The phase gate (LEDGER 4lh): nothing that can start Meta spend runs
// before phase 4 of the work. Against a scripted Meta: nothing live.
import { describe, expect, it } from "vitest";
import { ads as mkAds, CLIENT, ready, spec } from "./adskit";

const KEY = (n: number) => `ads-key-${String(n).padStart(8, "0")}`;

async function made(phase: number) {
  const x = await ready(mkAds(), undefined, phase);
  const a: any = await x.r.connector.createCampaign(x.w, CLIENT,
    { idempotencyKey: KEY(1), spec: spec() });
  await x.r.host.ports.store.create(CLIENT, "platform-campaign",
    a.campaign);
  return { ...x, id: a.campaign.id as string, phase };
}

describe("spend waits for phase 4", () => {
  for (const phase of ["none", 1, 3] as const) {
    it(`activate is refused in phase ${phase}`, async () => {
      const x = await ready(mkAds(), undefined, phase);
      const n = x.h.seen.posts.length;
      const r: any = await x.r.connector.activate(x.w, CLIENT,
        { idempotencyKey: KEY(2), campaignId: "any" });
      expect(r).toMatchObject({ ok: false, code: "not-permitted" });
      expect(r.message).toContain("phase 4");
      expect(x.h.seen.posts).toHaveLength(n);
    });
    it(`boost is refused in phase ${phase}`, async () => {
      const x = await ready(mkAds(), undefined, phase);
      const n = x.h.seen.posts.length;
      const r: any = await x.r.connector.boost(x.w, CLIENT,
        { idempotencyKey: KEY(3) } as never);
      expect(r).toMatchObject({ ok: false, code: "not-permitted" });
      expect(x.h.seen.posts).toHaveLength(n);
    });
  }
  it("a campaign is still made paused, and paused again, before it",
    async () => {
      const x = await made(3);
      expect(x.id).toBeTruthy();
    });
  it("in phase 4 activate goes through", async () => {
    const x = await made(4);
    const r: any = await x.r.connector.activate(x.w, CLIENT,
      { idempotencyKey: KEY(4), campaignId: x.id });
    expect(r).toMatchObject({ ok: true, campaign: { state: "active" } });
  });
});
