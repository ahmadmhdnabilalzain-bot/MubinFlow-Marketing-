// A payment that arrives while a step of the order is running is not
// written over by the step, and its row stays until it is on the file.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { applyPayments, filesIn, recordVerifiedPayment } from "../src";
import { websiteOrders } from "../src/runner-orders";
import {
  chatOnFile, freshDb, host,
} from "./kit";

const at = "2026-12-07T09:00:00.000Z";
const read = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));

describe("a payment while a step runs", () => {
  it("waits for the step, then both are on the order", async () => {
    const db = await freshDb();
    const h = await host(db);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pay-"));
    const f = path.join(dir, "c1", "order.json");
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify({ orderId: "o1" }));
    await chatOnFile(h, "o1", "c1");
    let release!: () => void;
    let started!: () => void;
    const gate = new Promise<void>((r) => { release = r; });
    const running = new Promise<void>((r) => { started = r; });
    // the flow's step: it reads the order, works, and writes it back
    const port = () => ({ orders: async () => ["c1"],
      run: async () => {
        const was = read(f);
        started();
        await gate;
        fs.writeFileSync(f, JSON.stringify({ ...was, built: true }));
        return { ok: true };
      } });
    const step = websiteOrders(h, { files: filesIn(dir),
      tools: { port, picks: () => ({}), jobNumberOf: () => "c1",
        flow: {} } as never }).run("c1", "c1", "build", at);
    await running;
    await recordVerifiedPayment(db, { client: "c1", order: "c1", at,
      event: { id: "evt_1", amountFils: 100 } });
    // busy: not written, not dropped, and the caller is not held up
    expect(await applyPayments(h, filesIn(dir))).toEqual([]);
    release();
    await step;
    expect(await applyPayments(h, filesIn(dir))).toEqual(["c1"]);
    expect(read(f)).toMatchObject({ built: true,
      payments: [{ paid: true }] });
  });
});
