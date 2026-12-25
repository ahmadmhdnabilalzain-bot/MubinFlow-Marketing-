import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chooseMotion, motionCard } from "../src/server/data/mine-motion";
import { adsFiguresOf } from "../src/server/ads-figures-node";
import { CLIENT, jobWorld } from "./job-world";

// W-REVIEW wire-green: a hold refuses, it never throws; one client's
// figures are never another's.
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });

function brokenOrder() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rwg-orders-"));
  fs.mkdirSync(path.join(dir, CLIENT));
  fs.writeFileSync(path.join(dir, CLIENT, "order.json"), "{ half a fi");
  return dir;
}

describe("the motion choice over an unreadable order file", () => {
  it("shows no open card instead of throwing", async () => {
    const env = { MARKETING_ORDERS_DIR: brokenOrder() };
    const c = await motionCard(w.owner, CLIENT, w.job, env);
    expect(c).toMatchObject({ ok: true, value: { open: false,
      chosen: null } });
  });
  it("refuses the choice instead of throwing", async () => {
    const env = { MARKETING_ORDERS_DIR: brokenOrder() };
    const r = await chooseMotion(w.owner, CLIENT, w.job, "live-3d", env);
    expect(r).toMatchObject({ ok: false, code: "no-order" });
  });
});

describe("the ads figures of one client", () => {
  const rep = (client: string, order: string) => ({ client, order,
    from: "2026-12-01", to: "2026-12-30", spentAed: 10, approvedAed: 100,
    pausedAt: [], rows: [] });
  const records = (rows: object[]) => ({
    list: async () => rows.map((value) => ({ key: "k", value })),
    get: async () => undefined } as never);
  it("never carries a report another client's key answers with",
    async () => {
      const out = await adsFiguresOf("acme", records([rep("acme", "o1"),
        rep("other", "o2")]));
      expect(out.map((m) => m.order)).toEqual(["o1"]);
    });
});
