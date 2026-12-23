import { describe, expect, it } from "vitest";
import { digestPass, memoryBook, scriptedNotifier, scriptedTasks,
  tasksDay } from "../src";

const run = (now: string, digestFromHour?: number) => digestPass({
  port: scriptedTasks({ ok: true, tasks: tasksDay }), book: memoryBook(),
  notifiers: [scriptedNotifier()], now: () => now,
  ...(digestFromHour === undefined ? {} : { digestFromHour }) });

describe("the digest keeps the UAE's day", () => {
  it("names the day it is in Dubai", async () => {
    const r: any = await run("2026-12-10T21:30:00.000Z");
    expect(r.digest.message).toContain("Tasks for 2026-12-11");
    expect(r.digest.id).toBe("digest/2026-12-11");
  });
  it("counts the digest hour on the Dubai clock", async () => {
    const early: any = await run("2026-12-10T21:30:00.000Z", 9);
    expect(early.digest).toBeNull();
    const nine: any = await run("2026-12-10T05:00:00.000Z", 9);
    expect(nine.digest).not.toBeNull();
  });
});
