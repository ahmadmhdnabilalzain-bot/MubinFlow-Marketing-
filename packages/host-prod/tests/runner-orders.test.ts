import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { applyPayments, filesIn, recordVerifiedPayment, zipPath }
  from "../src";
import { freshDb, host } from "./kit";

const dbOf = async () => {
  const db = await freshDb();
  await host(db);
  return db;
};

// LEDGER 4rp, 4qx: a verified payment event is put on its order once,
// and only through the hook; nothing else marks an order paid.
const orderIn = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ro-"));
  const f = path.join(dir, "c1", "order.json");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ orderId: "o1" }));
  return { dir, f };
};
const at = "2026-12-07T09:00:00.000Z";

describe("a verified payment", () => {
  it("is put on the order once, however often it is told", async () => {
    const db = await dbOf(), { dir, f } = orderIn();
    const e = { client: "c1", order: "c1", at,
      event: { id: "evt_1", amountFils: 100 } };
    expect(await recordVerifiedPayment(db, e)).toBe(true);
    expect(await recordVerifiedPayment(db, e)).toBe(false);
    expect(await applyPayments(await host(db), filesIn(dir))).toEqual(["c1"]);
    expect(await applyPayments(await host(db), filesIn(dir))).toEqual([]);
    const o = JSON.parse(fs.readFileSync(f, "utf8"));
    expect(o.payments).toEqual([{ order: "o1", paid: true,
      event: { id: "evt_1", amount: 100, currency: "AED", at } }]);
  });
  it("reaches the order file whole: written beside, renamed over", async () => {
    const db = await dbOf(), { dir, f } = orderIn();
    await recordVerifiedPayment(db, { client: "c1", order: "c1",
      event: { id: "evt_a", amountFils: 100 }, at });
    const before = fs.readFileSync(f, "utf8");
    const real = fs.renameSync;
    fs.renameSync = () => { throw new Error("the disk went away"); };
    try {
      await expect(applyPayments(await host(db), filesIn(dir))).rejects
        .toThrow(/disk went away/);
    } finally { fs.renameSync = real; }
    expect(fs.readFileSync(f, "utf8")).toBe(before);
    expect(fs.readdirSync(path.dirname(f))).toEqual(["order.json"]);
    // the payment was kept for the next tick, and lands then
    expect(await applyPayments(await host(db), filesIn(dir))).toEqual(["c1"]);
    expect(fs.readdirSync(path.dirname(f))).toEqual(["order.json"]);
  });
  it("another client's order is never touched", async () => {
    const db = await dbOf(), { dir, f } = orderIn();
    await recordVerifiedPayment(db, { client: "c2", order: "c2",
      event: { id: "evt_2", amountFils: 100 }, at });
    expect(await applyPayments(await host(db), filesIn(dir))).toEqual([]);
    expect(JSON.parse(fs.readFileSync(f, "utf8")).payments).toBeUndefined();
  });
});

describe("a real order id, which is never the client's id", () => {
  const REAL = "ord_8f3a1c2e-5b7d-4e90-a1c4-0d2f6b9e7a31";
  const put = (dir: string, client: string, name: string, o: object) => {
    const f = path.join(dir, client, name);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(o));
    return f;
  };
  it("is found by the order id its file carries", async () => {
    const db = await dbOf(), dir = fs.mkdtempSync(path.join(os.tmpdir(),
      "ro2-"));
    const f = put(dir, "c1", "order.json", { orderId: REAL });
    await recordVerifiedPayment(db, { client: "c1", order: REAL,
      event: { id: "evt_9", amountFils: 100 }, at });
    expect(await applyPayments(await host(db), filesIn(dir))).toEqual(["c1"]);
    const o = JSON.parse(fs.readFileSync(f, "utf8"));
    expect(o.payments[0]).toMatchObject({ order: REAL, paid: true });
  });
  it("is found in a file that names no order yet, if it is the only one",
    async () => {
      const db = await dbOf(), dir = fs.mkdtempSync(path.join(os.tmpdir(),
        "ro3-"));
      const f = put(dir, "c1", "order.json", { job: "client" });
      await recordVerifiedPayment(db, { client: "c1", order: REAL,
        event: { id: "evt_10", amountFils: 100 }, at });
      await applyPayments(await host(db), filesIn(dir));
      const o = JSON.parse(fs.readFileSync(f, "utf8"));
      expect(o).toMatchObject({ orderId: REAL });
      expect(o.payments).toHaveLength(1);
    });
  it("never lands on another order's file", async () => {
    const db = await dbOf(), dir = fs.mkdtempSync(path.join(os.tmpdir(),
      "ro4-"));
    const f = put(dir, "c1", "order.json", { orderId: "ord_other" });
    await recordVerifiedPayment(db, { client: "c1", order: REAL,
      event: { id: "evt_11", amountFils: 100 }, at });
    expect(await applyPayments(await host(db), filesIn(dir))).toEqual([]);
    expect(JSON.parse(fs.readFileSync(f, "utf8")).payments).toBeUndefined();
  });
});

describe("a page's place in the zip", () => {
  it("maps an address to a file", () => {
    expect(zipPath("/")).toBe("index.html");
    expect(zipPath("/about/")).toBe("about/index.html");
    expect(zipPath("/assets/app.css")).toBe("assets/app.css");
  });
});
