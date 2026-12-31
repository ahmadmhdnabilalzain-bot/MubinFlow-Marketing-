// A step that ends well closes its own open rows, with the reason, however
// often they were answered and raised again; another matter's row stays.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { marketingAnswerAlarm, marketingHeldAlarm }
  from "@payroll/marketing/marketing";
import { runnerSteps, runnerTick, type OrderDeps } from "../src";
import {
  chatOnFile, CLIENT, freshDb, hand, host,
} from "./kit";

vi.spyOn(console, "warn").mockImplementation(() => {});
vi.spyOn(console, "error").mockImplementation(() => {});
const ORDER = "o-1", MATTER = "business-read/sign-off/account-manager";
type After = "silent" | "throws" | "fails";

/** Held; released, the maker is once `after`, the talk then held again on
 * its clock; the clock's asking makes it. */
function port(after: After) {
  const seen = { released: 0, tried: 0, made: 0 };
  const held = (at: string) => ({ ok: false, code: "held",
    message: "held", held: [{ order: ORDER, matter: MATTER,
      to: "account-manager",
      why: "Talk business-read/sign-off is held.", at, clock: true }] });
  return { seen, orders: async () => [ORDER],
    state: async () => (seen.made ? { step: "done", done: true }
      : { step: "make:business-read" }),
    maySpend: async () => ({ ok: true }),
    release: async () => { seen.released += 1; },
    run: async () => {
      if (!seen.released) return held("2026-12-07T09:00:00.000Z");
      seen.tried += 1;
      if (seen.tried === 1 && after === "throws") {
        throw new Error("the maker threw");
      }
      if (seen.tried === 1 && after === "fails") {
        return { ok: false, message: "the maker failed" };
      }
      if (seen.released < 2) return held("2026-12-07T10:00:00.000Z");
      seen.made += 1;
      return { ok: true };
    } };
}

async function walk(after: After) {
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: h.time.iso() });
  await chatOnFile(h, ORDER);
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "dc-")),
    "order.json");
  fs.writeFileSync(file, JSON.stringify({ orderId: ORDER }));
  const p = port(after);
  const order = { files: (c: string) => (c === CLIENT
    ? { [ORDER]: file } : {}), tools: {
    port: (c: string) => (c === CLIENT ? p
      : { ...p, orders: async () => [] }), picks: () => null,
    jobNumberOf: () => ORDER,
    flow: null } } as unknown as OrderDeps;
  const tick = async () => {
    clock.add(10 * 60_000);
    await runnerTick(h, runnerSteps(h, { order, env: {} }, "w")
      .filter((x) => x.id === "jobs"), "w");
  };
  const rows = async () => {
    const got = await h.ports.store.list(CLIENT, "alarm",
      (a) => a.kind === "talk-held");
    if (!got.ok) throw new Error("unread");
    return got.records.map((x) => x.record);
  };
  await tick();
  const [row] = await rows();
  await marketingHeldAlarm(h.ports.store, CLIENT, "another matter", "x",
    "Another matter.", h.time.iso(), "run", "account-manager",
    undefined, undefined, undefined, ORDER);
  clock.add(60_000);
  await marketingAnswerAlarm(h.ports.store, CLIENT, "talk-held",
    row!.subject, h.time.iso(), "account-manager",
    { kind: "action", words: "Make it again.", goOn: true });
  for (let n = 0; n < 40 && !p.seen.made; n += 1) await tick();
  await tick();
  return { p, rows: await rows() };
}

describe("a released step that ends well", () => {
  it.each(["silent", "throws", "fails"] as After[])(
    "maker %s once first: no row of its matter stays open", async (a) => {
      const got = await walk(a);
      expect(got.p.seen.made).toBe(1);
      const open = got.rows.filter((r) => !r.closedAt);
      expect(open.map((r) => r.subject)).toEqual(["another matter"]);
      const mine = got.rows.filter((r) => r.subject !== "another matter");
      expect(mine.map((r) => r.closedWhy)).toContain(
        "done: the new version was accepted");
    }, 90_000);
});
