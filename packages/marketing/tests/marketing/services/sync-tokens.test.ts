import { describe, expect, it } from "vitest";
import { OPERATOR, OWNER, syncRig } from "./sync-kit";

const lapsing = async (r: Awaited<ReturnType<typeof syncRig>>,
  on = "2026-12-10", platform = "meta-ads") => {
  for (const p of ["instagram", "tiktok", "meta-ads"]) {
    const c = await r.host.ports.store.get(r.client, "connection", p);
    if (!c.ok) throw new Error("no connection");
    await r.host.ports.store.replace(r.client, "connection",
      { ...c.record, lapsesOn: p === platform ? on : "2027-06-01" },
      c.version);
  }
};
const lapsesOn = async (r: any, platform = "meta-ads") =>
  ((await r.host.ports.store.get(r.client, "connection", platform)) as any)
    .record;

describe("tokens: refreshed before they lapse", () => {
  it("refreshes a connection inside the margin, through the connector",
    async () => {
      const r = await syncRig();
      await lapsing(r, "2026-12-10");
      const a = await r.sync.refreshTokens({ client: r.client }) as any;
      expect(a.ok).toBe(true);
      expect(a.report.find((x: any) => x.platform === "meta-ads").outcome)
        .toBe("refreshed");
      expect((await lapsesOn(r)).lapsesOn).toBe("2027-03-06");
      expect(r.w.reads).toContain("refresh");
    });
  it("leaves a connection that lapses beyond the margin alone",
    async () => {
      const r = await syncRig();
      await lapsing(r, "2026-12-14");
      const a = await r.sync.refreshTokens({ client: r.client }) as any;
      expect(a.report.find((x: any) => x.platform === "meta-ads").outcome)
        .toBe("not-due");
      expect((await lapsesOn(r)).lapsesOn).toBe("2026-12-14");
    });
  it("refreshes exactly at the margin, not one day before", async () => {
    const r = await syncRig();
    await lapsing(r, "2026-12-13");
    const a = await r.sync.refreshTokens({ client: r.client }) as any;
    expect(a.report.find((x: any) => x.platform === "meta-ads").outcome)
      .toBe("refreshed");
  });
  it("twenty refreshes at the same instant refresh once", async () => {
    const r = await syncRig();
    await lapsing(r);
    const all = await Promise.all(Array.from({ length: 20 }, () =>
      r.sync.refreshTokens({ client: r.client }))) as any[];
    expect(r.w.reads.filter((n) => n === "refresh")).toHaveLength(1);
    expect(all.filter((a) => a.ok)).toHaveLength(1);
    expect(all.filter((a) => !a.ok).every((a) => a.code === "busy"))
      .toBe(true);
  });
  it("two instances over one host refresh once", async () => {
    const r = await syncRig();
    await lapsing(r);
    const other = r.make();
    const all = await Promise.all([r.sync.refreshTokens({ client: r.client }),
      other.refreshTokens({ client: r.client })]) as any[];
    expect(r.w.reads.filter((n) => n === "refresh")).toHaveLength(1);
    expect(all.filter((a) => a.ok)).toHaveLength(1);
  });
  it("lets the next run refresh once the lease is given up", async () => {
    const r = await syncRig();
    await lapsing(r);
    expect(((await r.sync.refreshTokens({ client: r.client })) as any).ok)
      .toBe(true);
    expect(((await r.sync.refreshTokens({ client: r.client })) as any).ok)
      .toBe(true);
  });
});

describe("tokens: a refresh that fails for good", () => {
  const failing = async (code: string, message = "no") => {
    const r = await syncRig();
    await lapsing(r);
    const real = r.ports.connector as any;
    const ports = { ...r.ports, connector: { ...real,
      refresh: async () => ({ ok: false, code, message }) } };
    const { marketingSync } = await import("../../../src/marketing");
    const sync = marketingSync(ports as any, r.caps, r.options);
    return { r, sync };
  };
  it("marks the connection lapsed and tells the owner once",
    async () => {
      const { r, sync } = await failing("token-lapsed");
      const all = await Promise.all(Array.from({ length: 20 }, () =>
        sync.refreshTokens({ client: r.client, ownerUserId: "u-owner-1" })));
      expect(all.some((a) => a.ok)).toBe(true);
      expect((await lapsesOn(r)).state).toBe("lapsed");
      const mine = await r.items(OWNER);
      expect(mine).toHaveLength(1);
      expect(mine[0].refersTo).toEqual(["meta-ads", "token-lapsed"]);
      expect(await r.items(OPERATOR)).toHaveLength(0);
    });
  it("stops nothing else: the other connections are still refreshed",
    async () => {
      const { r, sync } = await failing("token-lapsed");
      await lapsing(r, "2026-12-10", "instagram");
      const c = await r.host.ports.store.get(r.client, "connection",
        "meta-ads") as any;
      await r.host.ports.store.replace(r.client, "connection",
        { ...c.record, lapsesOn: "2026-12-10" }, c.version);
      await sync.refreshTokens({ client: r.client, ownerUserId: "u-owner-1" });
      expect((await lapsesOn(r, "instagram")).state).toBe("lapsed");
      expect((await lapsesOn(r, "tiktok")).state).toBe("linked");
    });
  it("tells the operator when the fault is not the owner's", async () => {
    const { r, sync } = await failing("not-permitted");
    await sync.refreshTokens({ client: r.client, ownerUserId: "u-owner-1" });
    expect(await r.items(OPERATOR)).toHaveLength(1);
    expect(await r.items(OWNER)).toHaveLength(0);
  });
  it("does not lapse a connection for a passing fault", async () => {
    for (const code of ["rate-limited", "platform-error"]) {
      const { r, sync } = await failing(code);
      const a = await sync.refreshTokens({ client: r.client }) as any;
      expect(a.report.find((x: any) => x.platform === "meta-ads").outcome)
        .toBe("retry-later");
      expect((await lapsesOn(r)).state).toBe("linked");
      expect(await r.items(OPERATOR)).toHaveLength(0);
    }
  });
  it("puts no token and no connector words in any record or answer",
    async () => {
      const token = "tok-SECRET-0123456789";
      const { r, sync } = await failing("token-lapsed",
        `the token ${token} was refused`);
      const a = await sync.refreshTokens({ client: r.client,
        ownerUserId: "u-owner-1" });
      const trail = await r.host.ports.audit.list(r.client);
      const seen = JSON.stringify([a, await r.items(OWNER),
        await r.items(OPERATOR), trail, await lapsesOn(r)]);
      expect(seen).not.toContain(token);
      expect(seen).not.toContain("was refused");
      expect(trail.ok && trail.entries.length).toBeGreaterThan(0);
    });
  it("needs no Secrets port at all", async () => {
    const r = await syncRig();
    expect("secrets" in r.ports && Object.keys(r.sync)
      .includes("secrets")).toBe(false);
    const { marketingSync } = await import("../../../src/marketing");
    const { secrets: _s, ...rest } = r.ports as any;
    const s = marketingSync(rest, r.caps, r.options);
    expect(((await s.refreshTokens({ client: r.client })) as any).ok)
      .toBe(true);
  });
});
