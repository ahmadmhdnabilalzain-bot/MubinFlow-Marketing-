// A person's answer on a held row of an order wakes that order at the next
// tick, however long it rested: the row is told under the order's client,
// and the give-up count starts anew (LEDGER 5ef). The real job-rows pass,
// release road and job slot.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm, marketingOpenJob }
  from "@payroll/marketing/marketing";
import { runSlot } from "../../worker-service/src/jobs";
import { JOBS } from "../../worker-service/src/jobs-table";
import { SERVICE_DEFAULTS } from "../../worker-service/src/settings";
import { pgRecords } from "../src/kv";
import { jobRowsStep } from "../src/job-rows-step";
import { CLIENT, freshDb, hand, host } from "./kit";

const HOUR = 3_600_000;
const SLOT = "make:0", NAME = "social-order:o1";

async function world() {
  const now = hand(), db = await freshDb();
  let h = await host(db, { now });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: true, createdAt: h.time.iso() } as never);
  const opened = await marketingOpenJob({ store: h.ports.store,
    now: h.time.iso }, { client: CLIENT, kind: "website", title: "Posts",
    order: "o1", by: { kind: "agent", id: "operations-manager" } });
  if (!opened.ok) throw new Error(opened.message);
  const job = opened.job.number;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "wake-"));
  const list = path.join(root, job, "people", "held.json");
  fs.mkdirSync(path.dirname(list), { recursive: true });
  const hold = (matter: string) => fs.writeFileSync(list, JSON.stringify([
    { kind: "held", order: job, matter, seat: "copywriter",
      to: "account-manager", why: `${matter}: the take was lost.`,
      at: h.time.iso() }]));
  const held = () => JSON.parse(fs.readFileSync(list, "utf8")).length > 0;
  const rows = () => {
    now.add(1_000);
    return jobRowsStep(h, { MF_JOBS_ROOT: root }).run();
  };
  let ran = 0, sent = 0;
  const work = async () => {
    ran += 1;
    if (held()) return { ok: false as const, code: "failed" as const,
      message: "the take was lost" };
    sent += 1;
    return { ok: true as const };
  };
  const tick = async (hours = 0.1) => {
    now.add(hours * HOUR);
    await runSlot({ records: pgRecords(h.db, h.time.iso), owner: "t",
      settings: SERVICE_DEFAULTS, ports: {},
      host: { run: h.capabilities.run, ports: h.ports } } as never,
    JOBS.find((j) => j.id === "social-order")!, CLIENT, SLOT, NAME,
    h.time.iso(), "Asia/Dubai", work as never);
  };
  /** The open alarm of the held row, wherever it was filed. */
  const open = async () => {
    for (const c of [CLIENT, "us"]) {
      const got = await h.ports.store.list(c, "alarm", (a) =>
        a.subject.startsWith("list ") && !a.closedAt && !a.answer);
      if (got.ok && got.records[0]) {
        return { client: c, subject: got.records[0].record.subject };
      }
    }
    throw new Error("no open alarm");
  };
  const answer = async (stop = false) => {
    const a = await open();
    now.add(60_000);
    const got = await marketingAnswerAlarm(h.ports.store, a.client,
      "talk-held", a.subject, h.time.iso(), "account-manager",
      { kind: "action", words: "Seen to: go on.", goOn: true,
        ...(stop ? { goOn: undefined, reply: { do: "stop" as const } }
          : {}) });
    return { ...a, got };
  };
  const restart = async () => { h = await host(db, { now }); };
  /** The step gives up and rests a week, nothing changed. */
  const gaveUp = async () => {
    await rows();
    for (let i = 0; i < 9; i++) await tick(200);
    await tick();
  };
  return { hold, rows, tick, answer, open, restart, gaveUp,
    count: () => ({ ran, sent }) };
}

describe("a given-up order whose held row is answered", () => {
  it.each([24, 72, 240])("runs at the next tick, %i hours later",
    async (hours) => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      const before = w.count().ran;
      await w.tick(hours);
      const answered = await w.answer();
      expect(answered.client).toBe(CLIENT);
      await w.restart();
      await w.rows();
      await w.tick();
      expect(w.count()).toEqual({ ran: expect.any(Number), sent: 1 });
      expect(w.count().ran).toBeLessThanOrEqual(before + 2);
    }, 60_000);

  it("wakes once for each of two answers, with no hot loop", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    await w.tick(240);
    await w.answer();
    // the tick may come before the row is released: it wakes again after
    await w.tick();
    await w.rows();
    await w.tick();
    expect(w.count().sent).toBe(1);
    const ran = w.count().ran;
    await w.tick();
    await w.tick();
    expect(w.count().ran).toBe(ran);
  }, 60_000);

  it("is not woken by a stop", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    await w.tick(240);
    // a held row takes no "stop": it is noted, and wakes nothing
    expect((await w.answer(true)).got).toMatchObject({ ok: false });
    const ran = w.count().ran;
    await w.rows();
    await w.tick();
    expect(w.count()).toEqual({ ran, sent: 0 });
  }, 60_000);

  it("is woken by each of two lost takes, answered in turn", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    await w.tick(72);
    await w.answer();
    w.hold("talk-2");
    await w.rows();
    for (let i = 0; i < 9; i++) await w.tick(200);
    expect(w.count().sent).toBe(0);
    await w.answer();
    await w.rows();
    await w.tick();
    expect(w.count().sent).toBe(1);
  }, 60_000);

  it("starts the give-up count anew", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    await w.answer();
    // still held when it runs: one failure of a new count, a short rest
    await w.tick();
    const ran = w.count().ran;
    await w.tick(1);
    expect(w.count().ran).toBe(ran + 1);
  }, 60_000);
});
