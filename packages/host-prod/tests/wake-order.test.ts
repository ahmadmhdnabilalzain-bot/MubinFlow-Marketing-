// A person's answer on a held row of an order wakes that order at the next
// tick, however long it rested: the row is told under the order's client,
// and the give-up count starts anew (LEDGER 5ef). The real job-rows pass,
// release road and job slot.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MarketingAlarmKind } from "@payroll/contract";
import { marketingAnswerAlarm, marketingHeldAlarm }
  from "@payroll/marketing/marketing";
import { runSlot } from "../../worker-service/src/jobs";
import { JOBS } from "../../worker-service/src/jobs-table";
import { SERVICE_DEFAULTS } from "../../worker-service/src/settings";
import { pgRecords } from "../src/kv";
import { jobRowsStep } from "../src/job-rows-step";
import { CLIENT, freshDb, hand, host } from "./kit";

const HOUR = 3_600_000;
type Kind = MarketingAlarmKind;
const ORDER = "o-9f3a";
const SLOT = "make:0", NAME = `social-order:${ORDER}`;

async function world(jobOf = (o: string) =>
  `INT-social-${o.toLowerCase()}`) {
  const now = hand(), db = await freshDb();
  let h = await host(db, { now });
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: true, createdAt: h.time.iso() } as never);
  const order = async (id: string) => {
    const at = h.time.iso();
    const made = await h.ports.store.create(CLIENT, "signup-order", {
      id, client: CLIENT, tier: "standard", service: "organic-social",
      lines: [{ kind: "service", description: "Posts", quantity: 1,
        unitFils: 100, netFils: 100 }], netFils: 100, grossFils: 100,
      creditFils: 0, state: "paid", paidAt: at, notices: [], createdAt: at,
      period: { start: "2026-12-08", end: "2027-01-06", days: 30 },
    } as never);
    if (!made.ok) throw new Error(made.message);
  };
  await order(ORDER);
  const job = jobOf(ORDER);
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
        const { subject, figures } = got.records[0].record;
        return { client: c, subject, figures };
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
  /** A person notes another matter of the same client. */
  const unrelated = async () => {
    await marketingHeldAlarm(h.ports.store, CLIENT, "ads budget x", "x",
      "the budget", h.time.iso(), "run");
    now.add(60_000);
    await marketingAnswerAlarm(h.ports.store, CLIENT, "talk-held",
      "ads budget x", h.time.iso(), "account-manager",
      { kind: "action", words: "noted" });
  };
  const openOf = async (client: string) => {
    const got = await h.ports.store.list(client, "alarm",
      (a) => a.kind === "talk-held" && !a.closedAt);
    if (!got.ok) throw new Error(got.message);
    return got.records.length;
  };
  /** A row of any kind, raised and answered by the Account Manager. */
  const answerRow = async (kind: Kind, subject: string) => {
    const at = h.time.iso();
    const made = await h.ports.store.create(CLIENT, "alarm", { client: CLIENT,
      kind, subject, raisedAt: at, answerBy: at, figures: "x",
      clientWords: "x", owner: "account-manager" });
    if (!made.ok) throw new Error(made.message);
    now.add(60_000);
    const got = await marketingAnswerAlarm(h.ports.store, CLIENT, kind,
      subject, h.time.iso(), "account-manager",
      { kind: "action", words: "looked at it",
        ...(subject.startsWith("list ") ? { goOn: true as const } : {}) });
    if (!got.ok) throw new Error(got.why);
  };
  const restart = async () => { h = await host(db, { now }); };
  /** The step gives up and rests a week, nothing changed. */
  const gaveUp = async () => {
    await rows();
    for (let i = 0; i < 9; i++) await tick(200);
    await tick();
  };
  return { hold, rows, tick, answer, open, restart, gaveUp, unrelated,
    order, openOf, answerRow,
    count: () => ({ ran, sent }) };
}

describe("a given-up order whose held row is answered", () => {
  it.each([["social", "INT-social-"], ["comments", "INT-comments-"],
    ["website and pictures", "INT-"]])(
    "is found from the order for a %s job", async (_name, start) => {
      const w = await world((o) => `${start}${o.toLowerCase()}`);
      w.hold("talk-1");
      await w.gaveUp();
      expect((await w.open()).client).toBe(CLIENT);
    }, 60_000);

  it("is never our own where no order has the job", async () => {
    const w = await world(() => "INT-social-gone");
    w.hold("talk-1");
    await w.gaveUp();
    const got = await w.open();
    expect(got.client).toBe("us");
    expect(got.figures).toContain("owner not found");
  }, 60_000);
  it("closes the copy under our name once the order is there",
    async () => {
      const w = await world(() => "INT-social-o-late");
      w.hold("talk-1");
      await w.rows();
      await w.order("o-late");
      await w.rows();
      expect((await w.open()).client).toBe(CLIENT);
      expect(await w.openOf("us")).toBe(0);
    }, 60_000);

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

  it("is one try for an answer, and the count is not set anew",
    async () => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      await w.tick(72);
      await w.answer();
      const ran = w.count().ran;
      // before the release, at it, and 30 hours of ticks after
      await w.tick();
      await w.rows();
      w.hold("talk-2");
      for (let i = 0; i < 30; i++) await w.tick(1);
      expect(w.count().ran).toBe(ran + 1);
    }, 60_000);

  const rows: [Kind, string][] = [
    ...MarketingAlarmKind.options.map((k): [Kind, string] => [k, "x"]),
    ["talk-held", `run ${ORDER} talk-9 x`],
    ["talk-held", `stuck ${ORDER} make`],
    ["talk-held", `list abc INT-social-${ORDER} talk-1 x`],
  ];
  it.each(rows)("takes one try for an answered %s row (%s)",
    async (kind, subject) => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      const ran = w.count().ran;
      await w.answerRow(kind, subject);
      // a listed row counts from its release, which this one has not had
      const woken = subject.startsWith("list ") ? 0 : 1;
      for (let i = 0; i < 9; i++) await w.tick(1);
      expect(w.count().ran).toBe(ran + woken);
    }, 60_000);

  it.each(["stuck o-other make", "run INT-social-o-other talk-9 x"])(
    "takes no try for an answer on another order's row (%s)",
    async (subject) => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      await w.order("o-other");
      const ran = w.count().ran;
      await w.answerRow("talk-held", subject);
      for (let i = 0; i < 9; i++) await w.tick(1);
      expect(w.count().ran).toBe(ran);
    }, 60_000);

  it("takes one try for an unrelated answer", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    await w.unrelated();
    const ran = w.count().ran;
    for (let i = 0; i < 30; i++) await w.tick(1);
    expect(w.count().ran).toBe(ran + 1);
    expect(w.count().sent).toBe(0);
  }, 60_000);
});
