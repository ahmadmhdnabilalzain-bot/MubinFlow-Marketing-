// The real composition: a service made without readers of its own reads
// the figures through its host's store and connector.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { joinedJobs } from "../src/joined";
import type { ServiceHost } from "../src/types";

const C = "demo-bakery";

function host() {
  const h = marketingMemoryHost();
  const sh = { ports: { store: h.ports.store, clock: h.ports.clock,
    audit: h.ports.audit, notify: h.ports.notify,
    connector: h.ports.connector }, run: h.capabilities.run,
  walk: async () => ({ ok: false, message: "none" }) } as unknown as
    ServiceHost;
  return { h, sh };
}

describe("the service's own readers of figures", () => {
  it("lists only the platforms that are linked", async () => {
    const { h, sh } = host();
    const j = joinedJobs(sh);
    expect(await j.platforms(C)).toEqual([]);
    await h.ports.store.create(C, "connection", { client: C,
      platform: "instagram", wayIn: "operator-app", state: "linked",
      accountLabelData: "demo", secretRef: "secret:demo:abcd1234",
      consents: [], updatedAt: "2026-12-01T06:00:00.000Z" });
    await h.ports.store.create(C, "connection", { client: C,
      platform: "facebook", wayIn: "operator-app", state: "lapsed",
      consents: [], updatedAt: "2026-12-01T06:00:00.000Z" });
    expect(await j.platforms(C)).toEqual(["instagram"]);
  });
  it("keeps a day it could not read as a failed reading, not a zero",
    async () => {
      const { h, sh } = host();
      const j = joinedJobs(sh);
      // not linked at all: a day not read with its reason, once
      const r = await j.readDay(C, "instagram", "2026-12-06");
      expect(r.ok).toBe(true);
      expect((r as { note?: string }).note).toContain("not read");
      const got = await h.ports.store.get(C, "daily-reading",
        "instagram/2026-12-06");
      expect(got.ok && got.record.state).toBe("failed");
      expect(got.ok && got.record.figures).toBeUndefined();
    });
  it("leaves the trend watch and the rival study to their own units",
    async () => {
      const { sh } = host();
      const j = joinedJobs(sh);
      expect(await j.startTrendWatch(C, "2026-W50"))
        .toMatchObject({ ok: false, code: "not-connected" });
    });
});
