import { describe, expect, it } from "vitest";
import { classify, digestPass, memoryBook, scriptedNotifier,
  scriptedTasks, tasksDay } from "../src";

const NOW = "2026-12-10T09:00:00.000Z";
const mk = () => ({ book: memoryBook(), n: scriptedNotifier() });

describe("the task digest", () => {
  it("finds overdue and at-risk tasks, worst first", () => {
    const r = classify(tasksDay, NOW);
    expect(r.map((i) => [i.task.id, i.reason])).toEqual([
      ["t-late", "overdue"], ["t-blocked", "blocked"],
      ["t-behind", "behind"]]);
    expect(r[0]!.hours).toBe(24);
  });
  it("sends one digest a day and one alert per cause", async () => {
    const { book, n } = mk();
    const o = { port: scriptedTasks({ ok: true, tasks: tasksDay }),
      book, notifiers: [n], now: () => NOW };
    const a = await digestPass(o);
    if (!a.ok) throw new Error("failed");
    expect(a.raised).toHaveLength(3);
    expect(a.digest?.message).toContain("1 overdue, 2 at risk");
    const b = await digestPass({ ...o,
      now: () => "2026-12-10T11:00:00.000Z" });
    if (!b.ok) throw new Error("failed");
    expect(b.raised).toHaveLength(0);
    expect(b.digest).toBeNull();
    expect(n.sent).toHaveLength(4);
  });
  it("a new day brings a new digest; a moved deadline a new cause",
    async () => {
      const { book, n } = mk();
      const tasks = structuredClone(tasksDay);
      const o = { port: scriptedTasks(() => ({ ok: true as const, tasks })),
        book, notifiers: [n], now: () => NOW };
      await digestPass(o);
      tasks[0]!.dueAt = "2026-12-09T10:00:00.000Z";
      const c = await digestPass({ ...o,
        now: () => "2026-12-11T09:00:00.000Z" });
      if (!c.ok) throw new Error("failed");
      expect(c.digest).not.toBeNull();
      expect(c.raised.some((a) => a.subject === "t-late")).toBe(true);
    });
  it("holds the digest until its hour", async () => {
    const { book, n } = mk();
    const r = await digestPass({ port: scriptedTasks({ ok: true,
      tasks: tasksDay }), book, notifiers: [n], now: () => NOW,
    digestFromHour: 10 });
    if (!r.ok) throw new Error("failed");
    expect(r.digest).toBeNull();
    expect(r.raised).toHaveLength(3);
  });
  it("retries a failed send without raising again", async () => {
    const { book } = mk();
    const n = scriptedNotifier("scripted", 1);
    const o = { port: scriptedTasks({ ok: true, tasks: tasksDay }),
      book, notifiers: [n], now: () => NOW };
    await digestPass(o);
    await digestPass(o);
    expect(n.sent).toHaveLength(4);
  });
  it("says so when the task list is not connected", async () => {
    const r = await digestPass({ port: scriptedTasks({ ok: false,
      code: "not-connected", message: "no task store" }),
    book: memoryBook(), notifiers: [], now: () => NOW });
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
  });
  it("carries no task words, only ids and counts", async () => {
    const { book, n } = mk();
    await digestPass({ port: scriptedTasks({ ok: true,
      tasks: tasksDay }), book, notifiers: [n], now: () => NOW });
    expect(JSON.stringify(n.sent)).not.toMatch(/title|note/i);
  });
});
