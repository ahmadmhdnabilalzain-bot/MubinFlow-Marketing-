// A held row in a job folder that holds no order is read by the host's own
// pass, which raises the Account Manager's alarm once (LEDGER 5ef).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingFigureSteps, marketingUnreadNote,
  marketingUnreadTell, marketingClientRow,
} from "@payroll/marketing/marketing";
import { workRound } from "@payroll/marketing-queue";
import { putPasses } from "../src";
import { jobsRoot } from "../src/job-rows-step";
import { runnerSteps } from "../src/runner-steps";
import { CLIENT, freshDb, hand, host } from "./kit";

const row = (order: string) => [{ kind: "held", order, matter: "talk-1",
  seat: "copywriter", to: "account-manager",
  why: "Talk talk-1 is held: no answer.", at: "2026-12-26T10:00:00.000Z" }];

const put = (root: string, at: string, rows: unknown) => {
  const file = path.join(root, at);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(rows));
};

async function pass(root: string) {
  const h = await host(await freshDb());
  const step = runnerSteps(h, {}, "runner").find((s) => s.id === "job-rows")!;
  const before = process.env["MF_JOBS_ROOT"];
  process.env["MF_JOBS_ROOT"] = root;
  try {
    await step.run();
    await step.run();
  } finally {
    if (before === undefined) delete process.env["MF_JOBS_ROOT"];
    else process.env["MF_JOBS_ROOT"] = before;
  }
  const got = await h.ports.store.list(CLIENT, "alarm",
    (a) => a.kind === "talk-held");
  await h.close();
  return got.ok ? got.records.map((r) => r.record) : [];
}

describe("held rows of a job folder with no order", () => {
  it("raises one alarm each, for the folder's client", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
    put(root, `clients/${CLIENT}/jobs/j1/held.json`, row("J-1"));
    put(root, `clients/${CLIENT}/jobs/j2/people/held.json`, row("J-2"));
    // a folder with an order is the order's own run's to tell
    put(root, `clients/${CLIENT}/jobs/j3/order.json`, {});
    put(root, `clients/${CLIENT}/jobs/j3/held.json`, row("J-3"));
    const alarms = await pass(root);
    expect(alarms.map((a) => a.figures).sort()).toEqual([
      "job J-1: Talk talk-1 is held: no answer.",
      "job J-2: Talk talk-1 is held: no answer."]);
    expect(alarms.map((a) => a.owner)).toEqual(["account-manager",
      "account-manager"]);
  });
});

const open = async (root: string, h: Awaited<ReturnType<typeof host>>) => {
  const step = runnerSteps(h, {}, "runner").find((s) => s.id === "job-rows")!;
  process.env["MF_JOBS_ROOT"] = root;
  try {
    await step.run();
    await step.run();
  } finally { delete process.env["MF_JOBS_ROOT"]; }
  const got = await h.ports.store.list(CLIENT, "alarm",
    (a) => a.kind === "talk-held");
  return got.ok ? got.records.map((r) => r.record) : [];
};

describe("a held list that cannot be read", () => {
  it("raises one alarm naming the file, closed once it reads", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
    const at = `clients/${CLIENT}/jobs/cut/held.json`;
    const loop = `clients/${CLIENT}/jobs/loop/held.json`;
    put(root, at, []);
    fs.writeFileSync(path.join(root, at), '[{"kind":"held",');
    fs.mkdirSync(path.dirname(path.join(root, loop)), { recursive: true });
    fs.symlinkSync("held.json", path.join(root, loop));
    const h = await host(await freshDb());
    const first = await open(root, h);
    expect(first.map((a) => a.figures.includes("cannot be read")))
      .toEqual([true, true]);
    expect(first.map((a) => a.figures).join(" ")).toContain("jobs/cut/");
    fs.writeFileSync(path.join(root, at), "[]");
    fs.rmSync(path.join(root, loop));
    fs.writeFileSync(path.join(root, loop), "[]");
    const then = await open(root, h);
    expect(then).toHaveLength(2);
    expect(then.every((a) => a.closedAt)).toBe(true);
    await h.close();
  });

  it("reads the repository's own jobs folder where none is named", () => {
    const repo = path.resolve(import.meta.dirname, "../../..");
    expect(jobsRoot({})).toBe(path.join(repo, "jobs"));
    expect(jobsRoot({ MF_JOBS_ROOT: "/x" })).toBe("/x");
  });
});

describe("a row of the list of all jobs, with no order behind it", () => {
  it("goes to the operations manager after a business day", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
    const now = hand();
    const h = await host(await freshDb(), { now });
    // as the tools file a talk no road placed: the root's own list
    put(root, "held.json", [{ ...row("job unknown")[0],
      at: h.time.iso() }]);
    const alarms = async () => {
      const got = await h.ports.store.list("us", "alarm");
      return got.ok ? got.records.map((r) => r.record) : [];
    };
    process.env["MF_JOBS_ROOT"] = root;
    try {
      await runnerSteps(h, {}, "runner")
        .find((s) => s.id === "job-rows")!.run();
    } finally { delete process.env["MF_JOBS_ROOT"]; }
    const pass = async () => {
      await putPasses(h);
      await workRound({ db: h.db, now: h.time.ms, id: "w", slots: 4,
        handlers: h.queue.handlers, settings: h.queue.settings,
        budgetFallback: h.config.queue.dailyBudgetMicros });
    };
    await pass();
    expect((await alarms()).map((a) => [a.owner, a.escalatedTo]))
      .toEqual([["account-manager", undefined]]);
    now.add(3 * 86_400_000);
    await pass();
    expect((await alarms()).map((a) => a.escalatedTo))
      .toEqual(["operations-manager"]);
    await h.close();
  });
});

describe("a row that is gone", () => {
  it("closes its alarm at the next pass, and it goes to nobody", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
    const now = hand();
    const h = await host(await freshDb(), { now });
    const at = h.time.iso();
    const rows = ["talk-1", "talk-2"].map((matter) => (
      { ...row("job unknown")[0], matter, at }));
    const step = async () => {
      process.env["MF_JOBS_ROOT"] = root;
      try {
        await runnerSteps(h, {}, "runner")
          .find((s) => s.id === "job-rows")!.run();
      } finally { delete process.env["MF_JOBS_ROOT"]; }
    };
    const alarms = async () => {
      const got = await h.ports.store.list("us", "alarm");
      return (got.ok ? got.records.map((r) => r.record) : [])
        .sort((a, b) => a.subject.localeCompare(b.subject));
    };
    put(root, "held.json", rows);
    await step();
    // one is released: its row leaves the list
    put(root, "held.json", rows.slice(1));
    await step();
    expect((await alarms()).map((a) => Boolean(a.closedAt)))
      .toEqual([true, false]);
    now.add(3 * 86_400_000);
    await putPasses(h);
    await workRound({ db: h.db, now: h.time.ms, id: "w", slots: 4,
      handlers: h.queue.handlers, settings: h.queue.settings,
      budgetFallback: h.config.queue.dailyBudgetMicros });
    expect((await alarms()).map((a) => a.escalatedTo))
      .toEqual([undefined, "operations-manager"]);
    // the list itself gone: what it told is closed with it
    fs.rmSync(path.join(root, "held.json"));
    await step();
    const closed = await alarms();
    expect(closed).toHaveLength(2);
    expect(closed.every((a) => a.closedAt)).toBe(true);
    await h.close();
  });
});

describe("a row of a ruled talk that waits on work", () => {
  it("goes up if nobody acts, and closes once the talk is done", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
    const now = hand();
    const h = await host(await freshDb(), { now });
    const talk = { id: "r/1", state: "confirmed", stands: false, turns: [] };
    const talkFile = path.join(root, "team-talks", "r.json");
    put(root, "team-talks/r.json", { talks: [talk] });
    put(root, "held.json", [{ ...row("job unknown")[0], matter: "r/1",
      talk: "r/1", talkFile, at: h.time.iso() }]);
    const step = async () => {
      process.env["MF_JOBS_ROOT"] = root;
      try {
        await runnerSteps(h, {}, "runner")
          .find((s) => s.id === "job-rows")!.run();
      } finally { delete process.env["MF_JOBS_ROOT"]; }
    };
    const alarm = async () => {
      const got = await h.ports.store.list("us", "alarm");
      return got.ok ? got.records[0]!.record : undefined;
    };
    await step();
    now.add(3 * 86_400_000);
    await putPasses(h);
    await workRound({ db: h.db, now: h.time.ms, id: "w", slots: 4,
      handlers: h.queue.handlers, settings: h.queue.settings,
      budgetFallback: h.config.queue.dailyBudgetMicros });
    expect((await alarm())?.escalatedTo).toBe("operations-manager");
    expect((await alarm())?.closedAt).toBeUndefined();
    put(root, "team-talks/r.json", { talks: [{ ...talk, acted: {} }] });
    await step();
    expect(JSON.parse(fs.readFileSync(path.join(root, "held.json"), "utf8")))
      .toEqual([]);
    expect((await alarm())?.closedAt).toBeDefined();
    await h.close();
  });
});

describe("a long reason", () => {
  it("reaches the Account Manager whole", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
    const why = `held: ${"the verb is wrong; ".repeat(40)}run it again.`;
    put(root, `clients/${CLIENT}/jobs/j1/held.json`,
      [{ ...row("J-1")[0], why }]);
    expect((await pass(root)).map((a) => a.figures))
      .toEqual([`job J-1: ${why}`]);
  });
});

describe("a social piece's row, and the answer to it", () => {
  const LOST = [{ kind: "held", order: "J-9", matter: "social-paper",
    seat: "account-manager", to: "account-manager", clock: true, open: true,
    why: "unreadable: the paid file p1.png (it is gone): releasing this "
      + "row buys it once more", at: "2026-12-26T10:00:00.000Z" }];
  const at = `pieces/${CLIENT}/o-9/held.json`;

  it("is raised for the order's client; an answer releases it once",
    async () => {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
      put(root, at, LOST);
      const h = await host(await freshDb());
      const [alarm] = await open(root, h);
      expect(alarm?.client).toBe(CLIENT);
      const said = await marketingAnswerAlarm(h.ports.store, CLIENT,
        "talk-held", alarm!.subject, h.time.iso(), "account-manager",
        { kind: "action", words: "Release it: buy it once more.",
          goOn: true });
      expect(said.ok).toBe(true);
      const after = await open(root, h);
      expect(JSON.parse(fs.readFileSync(path.join(root, at), "utf8")))
        .toEqual([]);
      expect(after.filter((a) => !a.closedAt)).toEqual([]);
      // the row is gone: nothing more is released
      put(root, at, []);
      expect((await open(root, h)).length).toBe(after.length);
      await h.close();
    });

  it("notes words with no release, buys nothing, and says so",
    async () => {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
      put(root, at, LOST);
      const h = await host(await freshDb());
      const [alarm] = await open(root, h);
      const words = "Do not buy it again, please.";
      const said = await marketingAnswerAlarm(h.ports.store, CLIENT,
        "talk-held", alarm!.subject, h.time.iso(), "account-manager",
        { kind: "reason", words });
      expect(said).toEqual({ ok: false, noted: true,
        why: "Nothing was bought. The piece "
        + "is still waiting: release it, or change the work. Answer goOn: "
        + "true (buys this piece once more) or reply stop (nothing is "
        + "bought, it stays held)." });
      const [after] = await open(root, h);
      expect([after!.closedAt, after!.answer])
        .toEqual([undefined, undefined]);
      expect(after!.noted?.map((n) => n.words)).toEqual([words]);
      expect(JSON.parse(fs.readFileSync(path.join(root, at), "utf8")))
        .toHaveLength(1);
      await h.close();
    });

  it("takes a stop once: not asked again, nothing bought, still held",
    async () => {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
      put(root, at, LOST);
      const h = await host(await freshDb());
      const [alarm] = await open(root, h);
      const say = (words: string, more: object) => marketingAnswerAlarm(
        h.ports.store, CLIENT, "talk-held", alarm!.subject, h.time.iso(),
        "account-manager", { kind: "reason", words, ...more });
      const stop = { reply: { do: "stop" } };
      const taken = { ok: true, note: "Nothing more is wanted; nothing is "
        + "bought and it stays held." };
      expect(await say("Do not buy it again.", stop)).toEqual(taken);
      expect(await say("Still no.", stop)).toEqual(taken);
      const [after] = await open(root, h);
      await open(root, h);
      expect(after!.closedAt).toBeUndefined();
      expect(after!.answer?.words).toBe("Do not buy it again.");
      expect(after!.noted).toBeUndefined();
      // answered: the figures step gives nobody this task again
      const steps = await marketingFigureSteps(h.ports.store, CLIENT,
        "2026-12", h.time.iso());
      expect(steps.filter((s) => s.artifact === "escalation")).toEqual([]);
      expect(JSON.parse(fs.readFileSync(path.join(root, at), "utf8")))
        .toHaveLength(1);
      // a later yes still releases it, once
      expect(await say("Buy it after all.", { goOn: true }))
        .toEqual({ ok: true });
      await open(root, h);
      expect(JSON.parse(fs.readFileSync(path.join(root, at), "utf8")))
        .toEqual([]);
      await h.close();
    });
});

describe("a manager who says yes in words only", () => {
  it("is asked for the choice, and goOn then releases", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
    put(root, `pieces/${CLIENT}/o-9/held.json`, [{ kind: "held",
      order: "J-9", matter: "social-paper", seat: "account-manager",
      to: "account-manager", clock: true, open: true, why: "p1.png is "
        + "gone", at: "2026-12-26T10:00:00.000Z" }]);
    const h = await host(await freshDb());
    const [alarm] = await open(root, h);
    const say = (more: object) => marketingAnswerAlarm(h.ports.store,
      CLIENT, "talk-held", alarm!.subject, h.time.iso(),
      "account-manager", { kind: "action", words: "Yes, buy it again.",
        ...more });
    const asked = await say({});
    expect(asked.ok ? "" : asked.why).toContain("goOn: true");
    expect((await say({ goOn: true })).ok).toBe(true);
    await open(root, h);
    expect(JSON.parse(fs.readFileSync(path.join(root,
      `pieces/${CLIENT}/o-9/held.json`), "utf8"))).toEqual([]);
    await h.close();
  });
});

describe("a row another rule filed under an unread subject", () => {
  it("is not closed by the held lists' pass", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "job-rows-"));
    fs.mkdirSync(path.join(root, "clients"), { recursive: true });
    const h = await host(await freshDb());
    const at = h.time.iso();
    // as the words-unread rule files it (words-unread.ts)
    expect(await marketingClientRow(h.ports.store, CLIENT,
      "unread work-1", "Work work-1 is held.", at)).toBe(true);
    for (let n = 0; n < 3; n += 1) {
      marketingUnreadNote(CLIENT, "the post records");
    }
    await marketingUnreadTell(h.ports.store, CLIENT, at);
    const alarms = await open(root, h);
    await h.close();
    expect(alarms.map((a) => [a.subject, a.closedAt]).sort()).toEqual([
      ["unread the post records", undefined],
      ["unread work-1", undefined]]);
  });
});
