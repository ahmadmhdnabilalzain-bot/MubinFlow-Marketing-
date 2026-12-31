// A held order step, released by a person on the team's queue, goes on by
// the order's own job on the production runner: once where the maker is
// well, and by the job's own retry where the maker throws once.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { runnerSteps, runnerTick, type OrderDeps } from "../src";
import {
  chatOnFile, CLIENT, freshDb, hand, host,
} from "./kit";

vi.spyOn(console, "warn").mockImplementation(() => {});
vi.spyOn(console, "error").mockImplementation(() => {});
const ORDER = "o-1", MATTER = "website-design";

/** A step held until its row is answered; after that it throws `throws`
 * times, then makes. */
function port(throws: number) {
  const seen = { released: 0, made: 0, tried: 0 };
  return { seen, orders: async () => [ORDER],
    state: async () => (seen.made ? { step: "done", done: true }
      : { step: "website-build" }),
    maySpend: async () => ({ ok: true }),
    release: async () => { seen.released += 1; },
    run: async () => {
      if (!seen.released) {
        return { ok: false, code: "held", message: "held", held: [{
          order: ORDER, matter: MATTER, why: "Held.",
          at: "2026-12-07T09:00:00.000Z", to: "account-manager" }] };
      }
      seen.tried += 1;
      if (seen.tried <= throws) throw new Error("the maker failed");
      seen.made += 1;
      return { ok: true };
    } };
}

async function walk(throws: number) {
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: h.time.iso() });
  await chatOnFile(h, ORDER);
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "wr-")),
    "order.json");
  fs.writeFileSync(file, JSON.stringify({ orderId: ORDER }));
  const p = port(throws);
  // one client holds the order; the others have none
  const order = { files: (c: string) => (c === CLIENT
    ? { [ORDER]: file } : {}), tools: {
    port: (c: string) => (c === CLIENT ? p
      : { ...p, orders: async () => [] }), picks: () => null,
    jobNumberOf: () => ORDER, flow: null } } as unknown as OrderDeps;
  const tick = async () => {
    clock.add(10 * 60_000);
    await runnerTick(h, runnerSteps(h, { order, env: {} }, "w")
      .filter((x) => x.id === "jobs"), "w");
  };
  const rows = async () => {
    const got = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.subject.includes(MATTER));
    if (!got.ok) throw new Error("unread");
    return got.records.map((x) => x.record);
  };
  await tick();
  const [row] = await rows();
  await marketingAnswerAlarm(h.ports.store, CLIENT, "talk-held",
    row!.subject, h.time.iso(), "account-manager",
    { kind: "action", words: "Make it again.", goOn: true });
  return { p, tick, rows };
}

describe("a released order step", () => {
  it("is made by the next pass, and its row closes", async () => {
    const w = await walk(0);
    await w.tick();
    expect(w.p.seen).toMatchObject({ released: 1, made: 1 });
    await w.tick();
    const rows = await w.rows();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.closedAt).toBeDefined();
  }, 60_000);

  it("whose maker throws once is tried again by itself", async () => {
    const w = await walk(1);
    let passes = 0;
    while (!w.p.seen.made && passes < 12) { await w.tick(); passes += 1; }
    expect(w.p.seen).toMatchObject({ released: 1, made: 1, tried: 2 });
    process.stdout.write(`PASSES ${passes}\n`);
    await w.tick();
    expect((await w.rows())[0]!.closedAt).toBeDefined();
  }, 60_000);
});
