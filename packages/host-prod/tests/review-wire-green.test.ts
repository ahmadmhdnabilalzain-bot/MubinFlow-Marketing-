import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyPayments, filesIn, recordVerifiedPayment,
} from "../src/runner-orders";
import { served } from "../src/site-bar-step";
import { wiringOf } from "../src/runner-wiring";
import { freshDb, host } from "./kit";

// W-REVIEW wire-green: a payment is never lost or held back by another
// client's file, and a hold refuses, it never throws.
const at = "2026-12-20T09:00:00Z";
const ev = (id: string) => ({ id, amountFils: 100 });

describe("payments kept across clients", () => {
  it("an unreadable order file holds back no other client's payment",
    async () => {
      const db = await freshDb();
      await host(db);
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rwg-"));
      for (const c of ["a1", "b1"]) fs.mkdirSync(path.join(dir, c));
      fs.writeFileSync(path.join(dir, "a1", "order.json"), "{ half");
      fs.writeFileSync(path.join(dir, "b1", "order.json"),
        JSON.stringify({ orderId: "ob", payments: [] }));
      await recordVerifiedPayment(db, { client: "a1", order: "oa",
        event: ev("e1"), at });
      await recordVerifiedPayment(db, { client: "b1", order: "ob",
        event: ev("e2"), at });
      const moved = await applyPayments(await host(db), filesIn(dir));
      expect(moved).toEqual(["b1"]);
      const b = JSON.parse(fs.readFileSync(path.join(dir, "b1",
        "order.json"), "utf8"));
      expect(b.payments).toHaveLength(1);
      // the broken client's payment is kept, not lost
      const kept = await db.query("select key from host_kv where area = "
        + "'paid-events'");
      expect(kept.rows.map((r) => String(r.key))).toEqual(["a1/oa/e1"]);
    });
});

describe("the site bar's own server", () => {
  it("answers a malformed address with an error, never a crash",
    async () => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rwg-site-"));
      fs.writeFileSync(path.join(dir, "index.html"), "<p>x</p>");
      const status = await served(dir, (url) => new Promise<number>(
        (ok, bad) => {
          http.get(`${url}%E0%A4%A`, (r) => { r.resume();
            ok(r.statusCode ?? 0); }).on("error", bad);
        }));
      expect(status).toBe(404);
    });
  it("never serves a sibling folder that shares the name's start",
    async () => {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), "rwg-root-"));
      const dir = path.join(root, "j1"), sib = path.join(root, "j1-secret");
      fs.mkdirSync(dir); fs.mkdirSync(sib);
      fs.writeFileSync(path.join(sib, "x.txt"), "other client's file");
      const body = await served(dir, (url) => new Promise<number>(
        (ok, bad) => {
          http.get({ host: "127.0.0.1", port: new URL(url).port,
            path: "/../j1-secret/x.txt" }, (r) => { r.resume();
            ok(r.statusCode ?? 0); }).on("error", bad);
        }));
      expect(body).toBe(404);
    });
});

describe("the order watch's wiring", () => {
  it("is on when the orders folder is set (its module loads)", async () => {
    const h = await host(await freshDb());
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rwg-o-"));
    const w = await wiringOf(h, { MARKETING_ORDERS_DIR: dir });
    expect(w.orders).toBeDefined();
  });
});
