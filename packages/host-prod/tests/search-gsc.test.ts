// SEO-L3: a client has connected Search Console when its connection is
// linked and names a property; the operator's Google application is the
// other half. Neither: not connected, and no read is made.
import { describe, expect, it, vi } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { gscDoor } from "../src/search-gsc";

const conn = (extra: object = {}) => ({ client: "c1",
  platform: "search-console", wayIn: "operator-app", state: "linked",
  secretRef: "secret:google-oauth:abc1234",
  accountLabelData: "sc-domain:bakery.ae",
  consents: [], updatedAt: "2026-12-20T08:00:00.000Z", ...extra });
const BASE = { secrets: {} as never, cap: {} as never, holder: "op",
  app: { idRef: "a", secretRef: "b" } };

async function rig(record: object | null, base: unknown = BASE) {
  const host = marketingMemoryHost();
  if (record) {
    const r = await host.ports.store.create("c1", "connection" as never,
      record as never);
    if (!r.ok) throw new Error(`rig: ${JSON.stringify(r)}`);
  }
  const query = vi.fn(async () => ({ ok: true, report: { rows: [] } }));
  const make = vi.fn(() => ({ query })) as never;
  return { query, make, door: gscDoor({ store: host.ports.store,
    base: () => base as never, now: () => 0, make }) };
}

describe("the client's Search Console door", () => {
  it("is connected when the link is made and names a property",
    async () => {
      const r = await rig(conn());
      expect(await r.door.connected("c1")).toEqual({
        property: "sc-domain:bakery.ae" });
      await r.door.query("c1", { site: "sc-domain:bakery.ae",
        startDate: "2026-12-01", endDate: "2026-12-31" });
      expect(r.make).toHaveBeenCalledWith(expect.objectContaining({
        refreshRef: "secret:google-oauth:abc1234" }));
    });
  it("is not connected without a link, or when the link has lapsed",
    async () => {
      expect(await (await rig(null)).door.connected("c1")).toBeNull();
      const lapsed = await rig(conn({ state: "lapsed" }));
      expect(await lapsed.door.connected("c1")).toBeNull();
    });
  it("makes no read without the operator's Google application",
    async () => {
      const r = await rig(conn(), null);
      const a: any = await r.door.query("c1", { site: "sc-domain:x.ae",
        startDate: "2026-12-01", endDate: "2026-12-31" });
      expect(a.ok).toBe(false);
      expect(r.make).not.toHaveBeenCalled();
    });
});
