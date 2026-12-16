import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { openFileKit } from "../src/server/host-file";
import {
  orderMarginsOf, type OrderBook,
} from "../src/server/data/order-margin";
import type { HostKit } from "../src/server/kit";

// LEDGER 4lt: the operator sees each order's margin, and the costs
// that name no order as unassigned.
let kit: HostKit;
const CLIENT = "demo-bakery";
let aed = "";
beforeAll(async () => {
  const folder = mkdtempSync(path.join(tmpdir(), "web-margin-"));
  const r = spawnSync("npx", ["tsx", "scripts/make-demo-run.ts", folder],
    { cwd: path.resolve(import.meta.dirname, ".."), encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  const k = await openFileKit(folder);
  if ("error" in k) throw new Error(k.error);
  kit = k;
  const ex = await kit.ports.store.list(CLIENT, "cost-entry");
  if (!ex.ok) throw new Error(ex.message);
  const base = ex.records[0]?.record;
  if (!base) throw new Error("the demo run holds no cost entry");
  const put = async (id: string, extra: object) => {
    const w = await kit.ports.store.create(CLIENT, "cost-entry",
      { ...base, id, ...extra });
    if (!w.ok) throw new Error(w.message);
  };
  aed = base.costAed;
  await put(crypto.randomUUID(), { order: "demo-bakery-2026-12",
    kind: "models" });
  await put(crypto.randomUUID(), { kind: "hosting" });
}, 120_000);
afterAll(async () => { await kit?.close(); });

const book: OrderBook = {
  clientIds: async () => [CLIENT],
  orders: async () => [{ id: "demo-bakery-2026-12", client: CLIENT,
    netFils: 100_000, state: "paid" }],
};
const fils = (f: number) => `${Math.floor(f / 100)}.${String(f % 100)
  .padStart(2, "0")}`;

describe("the operator's margin by order", () => {
  it("shows the order's cost by kind and its margin", async () => {
    const r = await orderMarginsOf(kit, book, fils);
    if (!r.ok) throw new Error(r.message);
    const o = r.value.orders.find((x) => x.order === "demo-bakery-2026-12")!;
    expect(o.price).toBe("1000.00");
    expect(o.byKind.models).toBe(aed);
    expect(r.value.states["demo-bakery-2026-12"]).toBe("paid");
  });
  it("lists costs with no order as unassigned, never in a margin",
    async () => {
      const r = await orderMarginsOf(kit, book, fils);
      if (!r.ok) throw new Error(r.message);
      expect(r.value.unassigned.hosting).toBe(aed);
      const o = r.value.orders[0]!;
      expect(o.byKind.hosting).toBe("0.00");
    });
});
