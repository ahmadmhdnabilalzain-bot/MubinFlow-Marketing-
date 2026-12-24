import { describe, expect, it } from "vitest";
import { buildEngines, partBook } from "../src";
import { config, freshDb, host } from "./kit";

const OP = { userId: "u-op", name: "Op", role: "operator" };
const CL = { userId: "u-c", name: "Client", role: "client-owner" };

describe("the operator's settings", () => {
  it("are read from the store, the fixture being the first seed",
    async () => {
      const h = await host(await freshDb());
      const first = await h.operator.read();
      expect(first).not.toHaveProperty("multiplier");
      const l = await h.ports.store.list("operator", "operator-settings");
      expect(l.ok && l.records).toHaveLength(1);
      await h.close();
    });
  it("change by an operator only, a new version each, audited",
    async () => {
      const h = await host(await freshDb());
      expect((await h.operator.change(CL, { batchMax: 70 }) as any).code)
        .toBe("not-permitted");
      const r: any = await h.operator.change(OP, { batchMax: 70,
        studyFee: "150.00" });
      expect(r).toMatchObject({ ok: true, version: 2 });
      const now = await h.operator.read();
      expect(now).toMatchObject({ batchMax: 70, studyFee: "150.00" });
      const bad: any = await h.operator.change(OP, { batchMax: 0 });
      expect(bad.code).toBe("invalid-input");
      const mult: any = await h.operator.change(OP, { multiplier: 5 });
      expect(mult.code).toBe("invalid-input"); // no price multiplier (4ml)
      const trail: any = await h.ports.audit.list("operator");
      expect(trail.entries).toHaveLength(3);
      await h.close();
    });
  it("planted, more than two attempts is refused (4k)", async () => {
    const h = await host(await freshDb());
    const got: any = await h.operator.change(OP, { attemptsPerStep: 3 });
    expect(got.code).toBe("invalid-input");
    expect((await h.operator.read()).attemptsPerStep).toBe(2);
    await h.close();
  });
  it("set a budget, limits and a cost row, each audited", async () => {
    const db = await freshDb();
    const h = await host(db);
    expect((await h.operator.budget(OP, "demo-bakery", 7_000_000) as any)
      .ok).toBe(true);
    const b = await db.query("select daily_micros from client_budgets");
    expect(Number(b.rows[0]!.daily_micros)).toBe(7_000_000);
    await h.operator.limits(OP, [{ vendor: "v", keyId: "k", dim: "r",
      perMin: 5, perDay: null, sourceUrl: "https://x.test (made up)",
      readOn: "2026-12-07" }]);
    await h.operator.price(OP, "claude-test", { input: 1, output: 2,
      cacheWrite5m: 1, cacheRead: 1 });
    expect((await h.operator.prices())["claude-test"]!.output).toBe(2);
    expect(((await h.ports.audit.list("operator")) as any).entries.length)
      .toBe(3);
    await h.close();
  });
});

describe("the finishing engines", () => {
  it("make a final on the professional engine, never the draft",
    async () => {
      const parts = partBook();
      const f = buildEngines(config(), parts, { python: undefined });
      const by = Object.fromEntries(parts.report("t").parts.map((p) =>
        [p.id, p]));
      expect(by["finishing:draft"]!.state).toBe("on");
      if (!f.final) {
        expect(by["finishing:blender"]!.state).toBe("not-connected");
        expect(by["finishing:blender"]!.note).toContain(
          "install-blender.sh");
      }
      const t: any = { canvas: { fps: 25 }, sources: [], clips: [] };
      const r: any = await buildEngines(config({ finishing: {
        engines: ["draft"], final: "blender" } }), partBook())
        .render("final", t, { base: "/x", work: "/x", mode: "final" });
      expect(r.ok).toBe(false);
      expect(r.refusals[0].message).toContain("never made by the draft");
    });
});
