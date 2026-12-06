import { describe, expect, it } from "vitest";
import {
  MARKETING_ACTION_CLASSES, MARKETING_CLASS_PAYLOADS, marketingPayloadHash,
} from "@payroll/contract";
import { fx, uid } from "../kit";
import { CLIENT, m2aRig, runFor, said } from "./m2a-kit";

const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const SPEC = uid(8);
const AUD = uid(7);
const CAMP = uid(50);

// One body of each type the contract added, and a class that carries it.
const BODIES: Record<string, { body: object; action: string;
  amount?: string }> = {
  campaign: { body: { type: "campaign", spec: SPEC, total: "800.00" },
    action: "build-campaign-paused", amount: "800.00" },
  audience: { body: { type: "audience", spec: AUD },
    action: "upload-audience-or-outcomes-to-ad-platform" },
  boost: { body: { type: "boost", post: uid(9), platform: "meta-ads",
    amount: "100.00", days: 3 }, action: "send-boost-brief",
  amount: "100.00" },
  activate: { body: { type: "activate", campaign: CAMP, total: "800.00" },
    action: "launch-or-unpause-campaign", amount: "800.00" },
  "account-limit": { body: { type: "account-limit", platform: "meta-ads",
    limit: "5000.00" }, action: "build-campaign-paused", amount: "0.00" },
};

async function rigWithRecords() {
  const r = await m2aRig();
  const s = r.ports.store;
  await s.create(CLIENT, "campaign-spec", fx("campaign-spec", CLIENT,
    { id: SPEC }));
  await s.create(CLIENT, "audience-spec", fx("audience-spec", CLIENT,
    { id: AUD }));
  await s.create(CLIENT, "platform-campaign", fx("platform-campaign",
    CLIENT, { id: CAMP }));
  return r;
}

describe("round 3: every payload type is stored with its hash", () => {
  for (const [type, c] of Object.entries(BODIES)) {
    it(`stores a ${type} payload for ${c.action}`, async () => {
      const r = await rigWithRecords();
      const cls = MARKETING_ACTION_CLASSES.find((k) => k.id === c.action);
      const carried = (MARKETING_CLASS_PAYLOADS as unknown as Record<
        string, { payload: string }[]>)[c.action]!.map((p) => p.payload);
      expect(carried).toContain(type);
      const { host } = await runFor(r, String(cls?.owner), "start",
        "paid-media-plan");
      const a = ASK(await host.call("release_request", { client: CLIENT,
        action: c.action, summary: "Do it", payload: c.body,
        ...(c.amount === undefined ? {} : { amount: c.amount }) }));
      expect(a.ok).toBe(true);
      const act = await r.ports.store.get(CLIENT, "action",
        a.output.action);
      if (!act.ok) throw new Error(act.message);
      expect(act.record.payload.hash).toBe(marketingPayloadHash(type,
        c.body));
      const kept = await r.ports.store.get(CLIENT, "payload",
        act.record.payload.ref);
      expect(kept.ok && kept.record.body).toEqual(c.body);
    });
  }
  it("refuses a payload whose record is not the client's", async () => {
    const r = await m2aRig();
    const { host } = await runFor(r, "ppc-specialist", "start",
      "paid-media-plan");
    const a = ASK(await host.call("release_request", { client: CLIENT,
      action: "build-campaign-paused", summary: "Do it",
      payload: BODIES.campaign!.body, amount: "800.00" }));
    expect(said(a)).toMatch(/no-payload/);
  });
});
