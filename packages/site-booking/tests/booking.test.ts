import { describe, expect, it } from "vitest";
import { at, MON, rig, who } from "./kit";
import { MIN_MS } from "../src/uaetime";

describe("no double booking", () => {
  it("refuses a second booking of the same slot", async () => {
    const { svc } = rig();
    const a = await svc.book({ start: MON, ...who });
    const b = await svc.book({ start: MON, ...who });
    expect(a.ok).toBe(true);
    expect(b).toMatchObject({ ok: false, code: "clash" });
  });

  it("refuses an overlapping start, allows the next slot", async () => {
    const { svc } = rig();
    await svc.book({ start: MON, ...who });
    const o = await svc.book({ start: MON + 15 * MIN_MS, ...who });
    const next = await svc.book({ start: MON + 30 * MIN_MS, ...who });
    expect(o).toMatchObject({ ok: false, code: "clash" });
    expect(next.ok).toBe(true);
  });

  it("lets only one of two simultaneous requests through", async () => {
    const { svc, cal } = rig();
    const r = await Promise.all([1, 2, 3, 4, 5]
      .map(() => svc.book({ start: MON, ...who })));
    expect(r.filter((x) => x.ok)).toHaveLength(1);
    expect(cal.events.size).toBe(1);
  });

  it("respects what the client's calendar already holds", async () => {
    const { svc, cal } = rig();
    await cal.port.create({ title: "x", start: MON, end: MON + 60 * MIN_MS,
      ref: "private" });
    const r = await svc.book({ start: MON + 30 * MIN_MS, ...who });
    expect(r).toMatchObject({ ok: false, code: "clash" });
  });

  it("keeps a buffer either side when asked", async () => {
    const { svc } = rig({ bufferMin: 15 });
    await svc.book({ start: MON, ...who });
    const tight = await svc.book({ start: MON + 30 * MIN_MS, ...who });
    const ok = await svc.book({ start: MON + 60 * MIN_MS, ...who });
    expect(tight).toMatchObject({ ok: false, code: "clash" });
    expect(ok.ok).toBe(true);
  });

  it("frees the slot once cancelled", async () => {
    const { svc } = rig();
    const a = await svc.book({ start: MON, ...who });
    if (!a.ok) throw new Error("setup");
    await svc.cancel(a.booking.token);
    expect((await svc.book({ start: MON, ...who })).ok).toBe(true);
  });

  it("hides a taken slot from the free list", async () => {
    const { svc } = rig();
    const day = { f: at("2026-12-21", 0), t: at("2026-12-22", 0) };
    const before = await svc.slots(day.f, day.t);
    await svc.book({ start: MON, ...who });
    const after = await svc.slots(day.f, day.t);
    expect(before.some((s) => s.start === MON)).toBe(true);
    expect(after.some((s) => s.start === MON)).toBe(false);
    expect(after).toHaveLength(before.length - 1);
  });
});

describe("a named hold", () => {
  it("holds, not confirms, when the calendar write fails", async () => {
    const { svc, cal } = rig();
    cal.failWrites(1);
    const r = await svc.book({ start: MON, ...who });
    expect(r).toMatchObject({ ok: false, code: "hold",
      hold: { name: "calendar-write-failed", op: "book" } });
    if (r.ok || r.code !== "hold") throw new Error("setup");
    expect(r.booking.status).toBe("held");
    expect(r.message.subject).toBe("We have your request");
    expect(cal.events.size).toBe(0);
  });

  it("keeps the held slot from a second person", async () => {
    const { svc, cal } = rig();
    cal.failWrites(1);
    await svc.book({ start: MON, ...who });
    const b = await svc.book({ start: MON, ...who });
    expect(b).toMatchObject({ ok: false, code: "clash" });
  });

  it("confirms the held booking when the retry works", async () => {
    const { svc, cal } = rig();
    cal.failWrites(1);
    const r = await svc.book({ start: MON, ...who });
    if (r.ok || r.code !== "hold") throw new Error("setup");
    const again = await svc.retry(r.booking.id);
    expect(again).toMatchObject({ ok: true,
      booking: { status: "confirmed" } });
    expect(cal.events.size).toBe(1);
  });

  it("a throwing calendar is a hold, never a crash", async () => {
    const { svc, cal } = rig();
    cal.port.create = async () => { throw new Error("boom"); };
    const r = await svc.book({ start: MON, ...who });
    expect(r).toMatchObject({ ok: false, code: "hold" });
  });

  it("a failed move keeps the old time", async () => {
    const { svc, cal } = rig();
    const a = await svc.book({ start: MON, ...who });
    if (!a.ok) throw new Error("setup");
    cal.failWrites(1);
    const r = await svc.change(a.booking.token, MON + 60 * MIN_MS);
    expect(r).toMatchObject({ ok: false, code: "hold",
      hold: { op: "change" } });
    expect((await svc.lookup(a.booking.token))).toMatchObject({
      start: MON, status: "confirmed" });
  });

  it("a failed cancel keeps the booking and says so", async () => {
    const { svc, cal } = rig();
    const a = await svc.book({ start: MON, ...who });
    if (!a.ok) throw new Error("setup");
    cal.port.remove = async () => ({ ok: false, reason: "down" });
    const r = await svc.cancel(a.booking.token);
    expect(r).toMatchObject({ ok: false, code: "hold",
      hold: { op: "cancel" } });
    expect((await svc.lookup(a.booking.token))?.status).toBe("confirmed");
  });
});
