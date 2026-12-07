// Campaigns, audiences, boosts and limits stay refused in this unit:
// each says it is not offered, with the worker capability; without it,
// not permitted. (Publishing and answering have their own tests.)
import { describe, expect, it } from "vitest";
import { MARKETING_WRITING_METHODS } from "../../marketing/src/marketing";
import { CLIENT, link, rig } from "./kit";

describe("writing operations", () => {
  const later = ["createCampaign", "updateCampaign", "raiseTotal",
    "createAudience", "activate", "pause", "setAccountLimit", "boost"];
  const laterOf = MARKETING_WRITING_METHODS.filter((n) =>
    later.includes(n));
  it("every writing method is either offered or refused here", () => {
    expect(laterOf).toHaveLength(later.length);
  });
  for (const name of MARKETING_WRITING_METHODS) {
    it.skipIf(!later.includes(name))(
      `${name} refuses operation-not-offered`, async () => {
      const r = rig();
      await link(r);
      const f = (r.connector as any)[name];
      expect(await f(r.host.capabilities.worker, CLIENT, {
        idempotencyKey: "key-12345678", platform: "instagram" }))
        .toMatchObject({ ok: false, code: "operation-not-offered" });
      expect(r.seen.filter((c) => !/me\//.test(c.url))).toHaveLength(0);
    });
    it(`${name} without the worker capability is not permitted`,
      async () => {
        const r = rig();
        expect(await (r.connector as any)[name]({}, CLIENT, {}))
          .toMatchObject({ ok: false, code: "not-permitted" });
      });
  }
  for (const name of ["readSpend", "readInvoices"]) {
    it(`${name} is not offered`, async () => {
      const r = rig();
      expect(await (r.connector as any)[name](CLIENT, { platform:
        "instagram", from: "2026-12-01", to: "2026-12-02" }))
        .toMatchObject({ ok: false, code: "operation-not-offered" });
    });
  }
});
