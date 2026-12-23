// LEDGER 4qp, 4qt, 4qz: timed work runs by itself, once, as the
// system, with no person asked.
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  C, D, DAY, scheduler, site, world,
} from "./sched-kit";
import {
  operatorProblems, scanFolders,
} from "./operator-scan";
import { marketingClientArabicShown } from "@payroll/contract";

// 4me: Arabic is served exactly when its group has a passing gate record.
const arabic = (text: string | undefined) =>
  /[\u0600-\u06FF]/.test(text ?? "");

const live = site();
beforeAll(() => live.start());
afterAll(() => live.stop());

describe("4qt: reminders queue once and reach the channel once", () => {
  it("day 0 nothing, day 31 one reminder, day 91 the second; reruns "
    + "send nothing twice", async () => {
    const w = await world("none-yet");
    const s = scheduler(w, live.http);
    expect((await s.run()).clients[0]?.sent).toEqual([]);
    w.jump(31 * DAY);
    const a = await s.run();
    expect(a.clients[0]?.reminders).toHaveLength(1);
    expect(a.clients[0]?.sent).toHaveLength(1);
    await s.run();
    await s.run();
    expect(s.channel.sent).toHaveLength(1);
    expect(s.channel.sent[0]?.to).toBe("owner@demobakery.example");
    expect(s.channel.sent[0]?.en).not.toBe("");
    expect(arabic(s.channel.sent[0]?.ar))
      .toBe(marketingClientArabicShown("order-notes"));
    w.jump(60 * DAY);
    await s.run();
    await s.run();
    expect(s.channel.sent).toHaveLength(2);
  });
  it("a client with no e-mail keeps its messages queued, then sends "
    + "once when the e-mail is known", async () => {
    const w = await world("none-yet");
    const s = scheduler(w, live.http);
    let email: string | null = null;
    s.deps.emailOf = async () => email;
    w.jump(31 * DAY);
    const a = await (await import("../src")).runScheduler(s.deps);
    expect(a.clients[0]?.held).toHaveLength(1);
    expect(s.channel.sent).toHaveLength(0);
    email = "owner@demobakery.example";
    await (await import("../src")).runScheduler(s.deps);
    await (await import("../src")).runScheduler(s.deps);
    expect(s.channel.sent).toHaveLength(1);
  });
});

describe("4qz: the live check runs by itself on its schedule", () => {
  it("a due check runs and a not-due one does not", async () => {
    const w = await world("cloudflare");
    const s = scheduler(w, live.http);
    live.s.body = "<h1>Old</h1>";
    const a = await s.run();
    expect(a.clients[0]?.live[0]).toMatchObject({ ran: true,
      passed: false });
    const b = await s.run();
    expect(b.clients[0]?.live[0]).toMatchObject({ ran: false,
      why: "not due" });
    w.jump(11 * 60_000);
    const c = await s.run();
    expect(c.clients[0]?.live[0]).toMatchObject({ ran: true,
      passed: false });
    w.jump(5 * 60_000);
    expect((await s.run()).clients[0]?.live[0]?.ran).toBe(false);
  });
  it("a passed check notifies once, in both languages, then stops "
    + "checking", async () => {
    const w = await world("cloudflare");
    const s = scheduler(w, live.http);
    live.s.body = "<h1>Old</h1>";
    await s.run();
    live.s.body = "<h1>Home</h1>";
    w.jump(11 * 60_000);
    const up = await s.run();
    expect(up.clients[0]?.live[0]).toMatchObject({ ran: true,
      passed: true });
    for (let i = 0; i < 3; i++) {
      w.jump(DAY);
      expect((await s.run()).clients[0]?.live[0]?.ran).toBe(false);
    }
    expect(s.channel.sent).toHaveLength(1);
    expect(s.channel.sent[0]?.en).toContain(D);
    expect(arabic(s.channel.sent[0]?.ar))
      .toBe(marketingClientArabicShown("live"));
  });
  it("a spent schedule tells the client once that we still wait",
    async () => {
      const w = await world("cloudflare");
      const s = scheduler(w, live.http);
      live.s.body = "<h1>Old</h1>";
      for (let i = 0; i < 14; i++) {
        w.jump(4 * DAY);
        await s.run();
      }
      expect(s.channel.sent.map((m) => m.id)
        .filter((id) => id.endsWith("/waiting")))
        .toEqual([`${w.job}/waiting`]);
    });
});

describe("4qp: nothing files a person or asks an operator", () => {
  it("every event the scheduler filed is the system's", async () => {
    const w = await world("cloudflare");
    const s = scheduler(w, live.http);
    live.s.body = "<h1>Home</h1>";
    w.jump(31 * DAY);
    await s.run();
    await s.run();
    const ev = await w.store.list(C, "job-history");
    if (!ev.ok) throw new Error(ev.message);
    const kinds = ev.records.map((e) => e.record.by.kind);
    expect(kinds.every((k) => k === "system")).toBe(true);
    expect(ev.records.filter((e) => e.record.kind === "live-check"))
      .not.toHaveLength(0);
    expect(ev.records.filter((e) => e.record.kind === "follow-up")
      .length).toBeGreaterThan(1);
    const lc = await w.store.list(C, "job-live-check");
    expect(lc.ok).toBe(true);
  });
  it("a planted operator fallback is caught, the sources are clean",
    () => {
      expect(operatorProblems("return { ok: false, next: \"operator\" };"))
        .toEqual(["next: operator"]);
      expect(operatorProblems("notify.put(c, { to: { kind: \"operator\""))
        .toContain("to the operator");
      expect(operatorProblems("{ by: { kind: \"person\", id: \"x\" } }"))
        .toEqual(["a person actor"]);
      expect(operatorProblems("const next = { kind: \"system\" };"))
        .toEqual([]);
      const here = path.dirname(new URL(import.meta.url).pathname);
      expect(scanFolders([path.join(here, "../src"),
        path.join(here, "../../worker-service/src")])).toEqual([]);
    });
});
