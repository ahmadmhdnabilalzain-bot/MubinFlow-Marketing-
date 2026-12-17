import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { marketingSync } from "../../../src/marketing";
import {
  addCampaign, OPERATOR, OWNER, setQuota, syncRig,
} from "./sync-kit";

const state = (r: any, platform = "meta-ads") =>
  r.host.ports.store.get(r.client, "account-state", platform) as
    Promise<any>;
const withAccount = (r: any, answer: any) => marketingSync({ ...r.ports,
  connector: { ...r.ports.connector,
    accountState: async () => answer } } as any, r.caps, r.options);
const now = "2026-12-06T09:00:00.000Z";
const good = { ok: true, state: { client: "demo-bakery",
  platform: "meta-ads", paymentMethodPresent: true, restricted: false,
  checkedAt: now } };
const bad = { ok: true, state: { ...good.state, restricted: true } };

describe("account: what each platform says the account may do", () => {
  it("stores the state of every linked platform", async () => {
    const r = await syncRig();
    const out = await r.sync.syncAccount({ client: r.client }) as any;
    expect(out.report.map((x: any) => x.platform).sort())
      .toEqual(["instagram", "meta-ads", "tiktok"]);
    expect((await state(r)).record.restricted).toBe(false);
    expect(await r.items(OPERATOR)).toHaveLength(0);
  });
  it("stores a restriction and tells once, owner and operator",
    async () => {
      const r = await syncRig();
      await withAccount(r, good).syncAccount({ client: r.client });
      const s = withAccount(r, bad);
      await Promise.all(Array.from({ length: 20 }, () => s.syncAccount(
        { client: r.client, ownerUserId: "u-owner-1" })));
      expect((await state(r)).record.restricted).toBe(true);
      expect(await r.items(OPERATOR)).toHaveLength(3);
      expect(await r.items(OWNER)).toHaveLength(3);
    });
  it("tells nothing when the account stays as it was", async () => {
    const r = await syncRig();
    const s = withAccount(r, good);
    await s.syncAccount({ client: r.client });
    await s.syncAccount({ client: r.client });
    expect(await r.items(OPERATOR)).toHaveLength(0);
  });
  it("takes an account it cannot read as restricted, and says so",
    async () => {
      const r = await syncRig();
      const s = withAccount(r, { ok: false, code: "not-linked",
        message: "x" });
      const out = await s.syncAccount({ client: r.client }) as any;
      expect(out.report[0].unread).toBe(true);
      expect((await state(r)).record).toMatchObject({ restricted: true,
        paymentMethodPresent: false });
      expect(await r.items(OPERATOR)).not.toHaveLength(0);
    });
  it("lets a passing fault stand without a verdict", async () => {
    const r = await syncRig();
    const s = withAccount(r, { ok: false, code: "rate-limited",
      message: "x" });
    await s.syncAccount({ client: r.client });
    expect((await state(r)).ok).toBe(false);
  });
  it("reads nothing when the quota is passed", async () => {
    const r = await syncRig();
    await setQuota(r, "meta-ads", 1);
    await setQuota(r, "instagram", 1);
    await setQuota(r, "tiktok", 1);
    const out = await r.sync.syncAccount({ client: r.client }) as any;
    expect(out.report.every((x: any) => x.deferred)).toBe(true);
    expect(r.w.reads).not.toContain("accountState");
  });
});

describe("account: capabilities lost", () => {
  const without = (r: any, offered: boolean) => marketingSync({ ...r.ports,
    connector: { ...r.ports.connector, capabilities: async (c: string,
      p: string) => {
      const real = await r.ports.connector.capabilities(c, p);
      return { ...real, capabilities: real.capabilities.map((x: any) =>
        x.operation === "readSpend" ? { ...x, offered } : x) };
    } } } as any, r.caps, r.options);
  it("stores a withdrawn permission and tells once", async () => {
    const r = await syncRig();
    await addCampaign(r, "100.00");
    const s = without(r, false);
    const all = await Promise.all(Array.from({ length: 20 }, () =>
      s.syncAccount({ client: r.client, ownerUserId: "u-owner-1" }))) as any[];
    expect(all.flatMap((a) => a.report).flatMap((x: any) =>
      x.capabilitiesLost).length).toBeGreaterThan(0);
    const c = await r.host.ports.store.get(r.client, "capability",
      "meta-ads/readSpend/-/-") as any;
    expect(c.record.offered).toBe(false);
    expect(await r.items(OPERATOR)).toHaveLength(1);
    expect(await r.items(OWNER)).toHaveLength(1);
  });
  it("tells nothing when every capability stands", async () => {
    const r = await syncRig();
    await without(r, true).syncAccount({ client: r.client });
    expect(await r.items(OPERATOR)).toHaveLength(0);
  });
});

describe("results: the contract has no record for them", () => {
  it("is refused before any read is made", async () => {
    const r = await syncRig();
    const out = await r.sync.readResults({ client: r.client,
      platform: "instagram", from: "2026-12-01", to: "2026-12-06" }) as any;
    expect(out).toMatchObject({ ok: false, code: "contract-missing" });
    expect(r.w.reads).not.toContain("readResults");
  });
  it("still checks its input first", async () => {
    const r = await syncRig();
    expect((await r.sync.readResults({ client: r.client,
      platform: "nowhere" }) as any).code).toBe("bad-input");
  });
});

describe("no method throws, whatever it is given", () => {
  const nasty = fc.oneof(fc.constant(null), fc.constant(undefined),
    fc.constant({}), fc.constant([]), fc.anything(),
    fc.record({ client: fc.anything(), period: fc.anything(),
      platform: fc.anything(), leftOn: fc.anything(),
      ownerUserId: fc.anything(), from: fc.anything(), to: fc.anything() },
    { requiredKeys: [] }),
    fc.record({ client: fc.constant("demo-bakery"),
      period: fc.constant("2026-12"), leftOn: fc.anything() },
    { requiredKeys: [] }));
  const methods = (s: object) => Object.entries(s).filter(([, v]) =>
    typeof v === "function") as [string, (i: unknown) => Promise<any>][];
  it("answers every method with ok and, if refused, a code", async () => {
    const r = await syncRig();
    expect(methods(r.sync).map(([n]) => n).sort()).toEqual(["readResults",
      "refreshTokens", "sweepFiles", "syncAccount", "syncSpend"]);
    for (const [name, f] of methods(r.sync)) {
      await fc.assert(fc.asyncProperty(nasty, async (v) => {
        const a = await f(v);
        expect(typeof a?.ok, name).toBe("boolean");
        if (!a.ok) expect(typeof a.code, name).toBe("string");
      }), { numRuns: 40 });
    }
  });
  it("refuses a throwing getter and a Proxy", async () => {
    const r = await syncRig();
    const getter = { get client() { throw new Error("x"); } };
    const proxy = new Proxy({}, { get: () => { throw new Error("x"); } });
    for (const [name, f] of methods(r.sync)) {
      for (const v of [getter, proxy]) {
        expect((await f(v)).ok, name).toBe(false);
      }
    }
  });
  it("answers a throwing port with a refusal", async () => {
    const r = await syncRig();
    const boom = new Proxy({}, { get: () => () => { throw new Error("x"); } });
    for (const bad of ["store", "clock", "notify", "files", "audit",
      "connector", "rates"]) {
      const s = marketingSync({ ...r.ports, [bad]: boom } as any, r.caps,
        r.options);
      for (const [name, f] of methods(s)) {
        const a = await f({ client: r.client, period: "2026-12-01-31d",
          platform: "instagram", from: "2026-12-01", to: "2026-12-02" });
        expect(typeof a.ok, `${bad} ${name}`).toBe("boolean");
      }
    }
  });
  it("refuses a card number in any field of a method", async () => {
    const r = await syncRig();
    const a = await r.sync.refreshTokens({ client: r.client,
      ownerUserId: "4111111111111111" }) as any;
    expect(a.ok).toBe(false);
    expect(["bad-input", "card-number-refused"]).toContain(a.code);
  });
});
