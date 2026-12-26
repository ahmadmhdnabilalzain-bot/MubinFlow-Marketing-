// The host's pass: a payment whose order file stays held is not lost. The
// pass fails aloud and the next one puts it on the file.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { freshDb, host } from "./kit";

const event = { id: "evt_lock", amountFils: 100 };

describe("an order file held through the payments pass", () => {
  it("keeps the payment and says so", async () => {
    vi.stubEnv("MF_LOCK_WAIT_MS", "200");
    const { applyPayments, filesIn, recordVerifiedPayment } =
      await import("../src/runner-orders");
    const { tryLock } = await import("../../../tools/lib/file-lock.mjs");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "paylock-"));
    fs.mkdirSync(path.join(dir, "c1"));
    const file = path.join(dir, "c1", "order.json");
    fs.writeFileSync(file, JSON.stringify({ orderId: "c1" }));
    const db = await freshDb();
    await host(db);
    await recordVerifiedPayment(db, { client: "c1", order: "c1", event,
      at: "2026-12-26T00:00:00Z" });
    const release = tryLock(`${file}.lock`)!;
    await expect(applyPayments(db, filesIn(dir)))
      .rejects.toThrow("is held by process");
    release();
    expect(await applyPayments(db, filesIn(dir))).toEqual(["c1"]);
    expect(fs.readFileSync(file, "utf8")).toContain("evt_lock");
  });
});
