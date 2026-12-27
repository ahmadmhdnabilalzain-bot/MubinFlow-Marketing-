// A website client's correction is put on their brief; a page that was
// asked and held is not asked again until something changes; and the
// spend cap of the asking is each client's own.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { pgRecords } from "../src/kv";
import { readBackStep } from "../src/read-back-order";
import { websitePage } from "../src/read-back-website";
import { readBackJob } from "../src/read-back-wiring";
import { freshDb, host } from "./kit";

const iso = () => "2026-12-07T09:00:00.000Z";
const free = <T>(fn: () => T) => Promise.resolve(fn());

describe("a website client's correction", () => {
  it("goes on the brief, once, and the seat is told it", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cr-"));
    const file = path.join(dir, "c1", "order.json");
    fs.mkdirSync(path.dirname(file));
    // a named intake must be there to be read
    fs.writeFileSync(path.join(dir, "intake.json"), "{}");
    fs.writeFileSync(file, JSON.stringify({ client: "c1",
      intake: { kind: "chat", file: path.join(dir, "intake.json") } }));
    const tasks: string[] = [];
    const ask = async (a: { task: string; system: string }) => {
      // asked to take the page, the account manager says so
      if (a.system.includes("Confirm or not")) return { text:
        '{"settled":true,"words":"I take the page."}' };
      tasks.push(a.task);
      return { text: '{"summary":{"en":"","ar":""},"facts":{}}' };
    };
    for (let i = 0; i < 2; i++) {
      await websitePage({ dir, client: "c1", seat: ask, under: free,
        corrections: ["Green, not blue"], at: iso() });
    }
    expect(tasks[0]).toContain("Green, not blue");
    const on = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(on.amendments).toHaveLength(1);
    expect(on.amendments[0].said).toBe("Green, not blue");
  });
});

/** The step over a real database, one paid order, and a client whose
 * chat answers can be changed. */
async function paid(page: () => Promise<unknown>) {
  const { db } = await host(await freshDb());
  const answers = { colour: "blue" };
  const h = { db, time: { iso }, ports: { store: {
    operatorViewClientIds: async () => ({ ok: true, clients: ["c1"] }),
    list: async () => ({ ok: true, records: [{ record:
      { order: "o1" } }] }),
    get: async (_c: string, kind: string) => ({ ok: true, record:
      kind === "signup-order" ? { service: "logo-identity", state: "paid" }
        : { floor: answers } }) } } };
  let asked = 0;
  const step = readBackStep(h as never, { page: async () => {
    asked += 1;
    return await page() as never;
  } });
  return { step, answers, asked: () => asked,
    records: pgRecords(db, iso) };
}

describe("a page that was held", () => {
  it("is asked once, then only after a change", async () => {
    const p = await paid(async () => ({ refused: "the check said no" }));
    for (let i = 0; i < 3; i++) await p.step.run();
    expect(p.asked()).toBe(1);
    p.answers.colour = "green";
    await p.step.run();
    await p.step.run();
    expect(p.asked()).toBe(2);
  });

  it("is not asked again after a call that failed", async () => {
    const p = await paid(async () => { throw new Error("cap reached"); });
    await expect(p.step.run()).rejects.toThrow("cap reached");
    await p.step.run();
    expect(p.asked()).toBe(1);
    expect((await p.records.get<{ reasons: string[] }>("senior-queue",
      "c1/read-back/o1"))?.reasons[0]).toContain("cap reached");
  });

  it("is tried again while nothing could be asked at all", async () => {
    const p = await paid(async () => null);
    await p.step.run();
    await p.step.run();
    expect(p.asked()).toBe(2);
  });
});

describe("the spend cap of the read-back", () => {
  it("is each client's own", () => {
    expect(readBackJob("c1").job).not.toBe(readBackJob("c2").job);
  });
});
