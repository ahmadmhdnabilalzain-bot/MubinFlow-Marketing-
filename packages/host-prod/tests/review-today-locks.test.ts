// Every write of a website order's file waits for the file's lock, the
// one the order's steps and the payment are held under.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { withOrderLock } from "@payroll/marketing-worker-service";
import { markDelivered } from "../src/deliver-due";
import { pgRecords } from "../src/kv";
import { openWebsiteOrder } from "../src/website-open";
import { freshDb, host } from "./kit";

const iso = () => "2026-12-07T09:00:00.000Z";
/** The standing file: of the order that is opened. */
const STANDS = JSON.stringify({ orderId: "o1" });

/** Runs `act` while another holds the client's order file; says whether
 * the file changed before the lock was given up. */
async function whileHeld(act: (h: never, dir: string, file: string) =>
  Promise<unknown>) {
  const { db } = await host(await freshDb());
  const h = { db, time: { iso }, ports: { store: {
    get: async () => ({ ok: true, record: { business: "Demo" } }) } } };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lk-"));
  const file = path.join(dir, "c1", "order.json");
  fs.mkdirSync(path.dirname(file));
  fs.writeFileSync(file, STANDS);
  let free!: () => void, run!: Promise<unknown>, early = "";
  await withOrderLock(pgRecords(h.db, iso), "order-file:c1", async () => {
    run = act(h as never, dir, file);
    await new Promise((f) => setTimeout(f, 300));
    early = fs.readFileSync(file, "utf8");
  });
  await run;
  return { early, after: fs.readFileSync(file, "utf8") };
}

describe("writers of the order file", () => {
  it("waits to open the order", async () => {
    const r = await whileHeld((h, dir) => openWebsiteOrder(h,
      { flow: {} } as never, dir, { client: "c1", order: "o1", at: iso(),
        event: { id: "e1", amountFils: 1 } }));
    expect(r.early).toBe(STANDS);
    expect(r.after).toContain("brandDir");
  });

  // a timed pass never waits for a held file: it writes nothing then,
  // and the next pass marks it (delivery-busy.test.ts)
  it("marks it delivered only once the file is free", async () => {
    let again!: () => Promise<unknown>, at = "";
    const r = await whileHeld((h, _dir, file) => {
      at = file;
      again = () => markDelivered(h, "c1", file, iso());
      return again();
    });
    expect([r.early, r.after]).toEqual([STANDS, STANDS]);
    await again();
    expect(fs.readFileSync(at, "utf8")).toContain("delivered");
  });
});
