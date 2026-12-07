import { describe, expect, it } from "vitest";
import {
  marketingMemoryHost, marketingSeedClient, MARKETING_COLLECTION_NAMES,
} from "../../src/marketing";
import { seededHost } from "./kit";

const PORTS = ["audit", "clock", "connector", "files", "finance", "identity",
  "media", "notify", "payments", "people", "publicFigures", "rates",
  "runner", "secrets", "site", "store", "viewer"];

describe("a whole in-memory host", () => {
  it("wires all seventeen ports in one call", () => {
    const host = marketingMemoryHost();
    expect(Object.keys(host.ports).sort()).toEqual(PORTS);
    expect(MARKETING_COLLECTION_NAMES.length).toBeGreaterThan(40);
  });
  it("has a clock set and moved by hand, in Gulf time", async () => {
    const host = marketingMemoryHost({ start: "2026-12-06T21:00:00.000Z" });
    const c = host.test.clock;
    const port = host.ports.clock;
    expect(await port.localDate()).toEqual({ ok: true, date: "2026-12-07" });
    c.advance(3 * 3_600_000);
    expect(await port.localDate()).toEqual({ ok: true, date: "2026-12-07" });
    c.set("2026-12-06T19:59:59.000Z");
    expect(await port.localDate()).toEqual({ ok: true, date: "2026-12-06" });
    c.advance(1000);
    expect(await port.localDate()).toEqual({ ok: true, date: "2026-12-07" });
  });
  it("seeds one invented client from the contract's fixtures", async () => {
    const { host, client } = await seededHost();
    const s = host.ports.store;
    for (const c of ["profile", "switch", "period-budget", "settings",
      "content-choice", "scope", "cost-table", "default-mix"] as const) {
      const r = await s.list(client, c);
      expect(r.ok && r.records.length, c).toBe(1);
    }
    const caps = await s.list(client, "capability");
    expect(caps.ok && caps.records.length).toBeGreaterThan(20);
    expect(await s.operatorViewClientIds())
      .toEqual({ ok: true, clients: [client] });
  });
  it("links three platforms with a sealed demo token each", async () => {
    const { host, client } = await seededHost();
    const conns = await host.ports.store.list(client, "connection");
    const rows = conns.ok ? conns.records.map((r) => r.record) : [];
    expect(rows.map((c) => c.platform).sort())
      .toEqual(["instagram", "meta-ads", "tiktok"]);
    for (const c of rows) {
      expect(c.state).toBe("linked");
      expect(c.secretRef).toMatch(/^secret:platform-token:/);
    }
  });
  it("keeps a second invented client apart from the first", async () => {
    const host = marketingMemoryHost();
    await marketingSeedClient(host, { client: "demo-bakery" });
    await marketingSeedClient(host, { client: "demo-cafe" });
    const a = await host.ports.store.get("demo-bakery", "profile",
      "demo-cafe");
    expect(a).toMatchObject({ ok: false, code: "not-found" });
    expect(await host.ports.store.operatorViewClientIds())
      .toEqual({ ok: true, clients: ["demo-bakery", "demo-cafe"] });
  });
  it("uses invented names only", async () => {
    const { host, client } = await seededHost();
    const p = await host.ports.store.get(client, "profile", client);
    expect(JSON.stringify(p)).toContain("demo-bakery");
  });
});
