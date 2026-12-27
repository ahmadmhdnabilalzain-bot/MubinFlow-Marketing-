import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyPayments, filesIn, recordVerifiedPayment,
} from "../src/runner-orders";
import { barPorts } from "../src/site-bar-step";
import { freshDb, host } from "./kit";

// W-WIRE-SITE: WL-2 (a payment with no file is kept), WL-15 (the order
// is keyed by its job number), WL-13 (the cold review names its hold).
describe("the website order's wiring", () => {
  it("WL-2: a verified payment with no order file is kept", async () => {
    const db = await freshDb();
    const h = await host(db);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ww-"));
    const e = { client: "c1", order: "o1", at: "2026-12-20T09:00:00Z",
      event: { id: "evt_1", amountFils: 100 } };
    expect(await recordVerifiedPayment(db, e)).toBe(true);
    expect(await applyPayments(await host(db), filesIn(dir))).toEqual([]);
    const kept = await db.query("select count(*) n from host_kv where "
      + "area = 'paid-events'");
    expect(Number(kept.rows[0]!.n)).toBe(1);
    fs.mkdirSync(path.join(dir, "c1"));
    fs.writeFileSync(path.join(dir, "c1", "order.json"),
      JSON.stringify({ orderId: "o1", payments: [] }));
    expect(await applyPayments(await host(db), filesIn(dir))).toEqual(["c1"]);
    const after = await db.query("select count(*) n from host_kv where "
      + "area = 'paid-events'");
    expect(Number(after.rows[0]!.n)).toBe(0);
    await h.close();
  });
  it("WL-15: the order is keyed by its job number", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ww-"));
    fs.mkdirSync(path.join(dir, "c1"));
    const f = path.join(dir, "c1", "order.json");
    fs.writeFileSync(f, JSON.stringify({ orderId: "o1" }));
    expect(Object.keys(filesIn(dir)("c1"))).toEqual(["c1"]);
    fs.writeFileSync(f, JSON.stringify({ orderId: "o1",
      jobNumber: "C-0001-J001" }));
    expect(Object.keys(filesIn(dir)("c1"))).toEqual(["C-0001-J001"]);
  });
  it("WL-13: with no seat the cold review names the judging hold",
    async () => {
      const r = await barPorts().cold({} as never);
      expect(r).toMatchObject({ ok: false });
      expect((r as { why: string }).why).toMatch(/4oj, 4ok/);
    });
  it("a check module that will not load refuses one build, not the "
    + "step", async () => {
    const gone = () => Promise.reject(new Error("site-check is not here"));
    for (const load of [{ check: gone, bar: async () => ({ WIDTHS: [] }) },
      { check: async () => ({}), bar: gone }]) {
      const r = await barPorts(load).check({ dir: "/nowhere" } as never);
      expect(r).toMatchObject({ ok: false });
      expect((r as { why: string }).why).toMatch(/not here/);
    }
  });
});
