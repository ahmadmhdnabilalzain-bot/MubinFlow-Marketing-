// A website order whose named intake is gone: no seat is asked, nothing
// is bought, the team has one row that says why, and the next client's
// order goes on.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { pgRecords } from "../src/kv";
import { readBackStep } from "../src/read-back-order";
import { freshDb, host } from "./kit";

const iso = () => "2026-12-07T09:00:00.000Z";

/** Two paid website orders on signed chats; only c2's intake is there. */
function orders() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gone-"));
  for (const c of ["c1", "c2"]) {
    const intake = path.join(dir, c, "intake.json");
    fs.mkdirSync(path.join(dir, c));
    if (c === "c2") fs.writeFileSync(intake, "{}");
    fs.writeFileSync(path.join(dir, c, "order.json"), JSON.stringify({
      client: c, intake: { kind: "chat", file: intake } }));
  }
  return dir;
}

describe("a website order whose named intake is gone", () => {
  it("buys nothing, has one row and stops no other client", async () => {
    const { db } = await host(await freshDb());
    const asked: string[] = [];
    const h = { db, time: { iso }, ports: {
      notify: { put: async () => ({ ok: true }) },
      store: {
        operatorViewClientIds: async () => ({ ok: true,
          clients: ["c1", "c2"] }),
        list: async () => ({ ok: true,
          records: [{ record: { order: "o1" } }] }),
        get: async () => ({ ok: true,
          record: { service: "website", state: "paid" } }) } } };
    const step = readBackStep(h as never, {
      page: async () => { throw new Error("not a website order"); },
      orders: { dir: orders(), seat: (client) => async () => {
        asked.push(client);
        return { text: '{"summary":{"en":"","ar":""},"facts":{}}' };
      } } });
    await expect(step.run()).rejects.toThrow(/c1: unreadable: the intake/);
    expect(asked).not.toContain("c1");
    expect(asked).toContain("c2");
    const bought = asked.length;
    await step.run();
    await step.run();
    expect(asked).toHaveLength(bought);
    const rows = (await pgRecords(db, iso).list<{ client: string;
      status: string; reasons: string[] }>("senior-queue"))
      .map((r) => r.value).filter((r) => r.client === "c1");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.status).toBe("open");
    expect(rows[0]!.reasons[0]).toContain("cannot be read");
  }, 60_000);
});
