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
    const e = { client: "c1", order: "c1", event: "evt_1", at };
    expect(await recordVerifiedPayment(db, e)).toBe(true);
    expect(await recordVerifiedPayment(db, e)).toBe(false);
    expect(await applyPayments(db, filesIn(dir))).toEqual(["c1"]);
    expect(await applyPayments(db, filesIn(dir))).toEqual([]);
    const o = JSON.parse(fs.readFileSync(f, "utf8"));
    expect(o.payments).toEqual([{ order: "o1", paid: true,
      event: "evt_1", at }]);
  });
  it("another client's order is never touched", async () => {
    const db = await dbOf(), { dir, f } = orderIn();
    await recordVerifiedPayment(db, { client: "c2", order: "c2",
      event: "evt_2", at });
    expect(await applyPayments(db, filesIn(dir))).toEqual([]);
    expect(JSON.parse(fs.readFileSync(f, "utf8")).payments).toBeUndefined();
  });
});

describe("a payment for an order whose id the file does not name", () => {
  it("lands on the client's only file when it has no order id yet",
    async () => {
      const db = await dbOf(), { dir, f } = orderIn();
      fs.writeFileSync(f, JSON.stringify({ client: "c1" }));
      await recordVerifiedPayment(db, { client: "c1", order: "ord-9",
        event: "evt_9", at });
      expect(await applyPayments(db, filesIn(dir))).toEqual(["c1"]);
      const o = JSON.parse(fs.readFileSync(f, "utf8"));
      expect(o.orderId).toBe("ord-9");
      expect(o.payments).toEqual([{ order: "ord-9", paid: true,
        event: "evt_9", at }]);
    });
  it("never lands on a file that names another order", async () => {
    const db = await dbOf(), { dir, f } = orderIn();
    await recordVerifiedPayment(db, { client: "c1", order: "ord-9",
      event: "evt_9", at });
    expect(await applyPayments(db, filesIn(dir))).toEqual([]);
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
