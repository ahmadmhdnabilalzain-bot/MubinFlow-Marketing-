import { describe, expect, it } from "vitest";
import { at, MON, NOW, rig, who } from "./kit";
import { openSpans, UAE_WEEK, isOpen } from "../src/hours";
import { clock, parseIso, parts, toIso } from "../src/uaetime";
import { MIN_MS } from "../src/uaetime";

describe("UAE time", () => {
  it("reads and writes the fixed +04:00 offset", () => {
    expect(toIso(MON)).toBe("2026-12-21T09:00:00+04:00");
    expect(parseIso("2026-12-21T09:00:00+04:00")).toBe(MON);
    expect(parseIso("2026-12-21T05:00:00Z")).toBe(MON);
    expect(parseIso("2026-12-21T09:00")).toBe(MON);
    expect(parseIso("2026-12-21T01:00:00-04:00")).toBe(MON);
    expect(parseIso("tomorrow")).toBeNull();
  });

  it("gives the same slots under any host time zone", () => {
    const keep = process.env.TZ;
    const read = () => parts(MON);
    process.env.TZ = "America/Los_Angeles";
    const a = read();
    process.env.TZ = "Asia/Tokyo";
    const b = read();
    process.env.TZ = keep ?? "";
    expect(a).toEqual(b);
    expect(clock(MON)).toBe("09:00");
    expect(a.weekday).toBe(1);
  });

  it("has no daylight saving: June and December match", () => {
    expect(toIso(at("2026-06-15", 9))).toBe("2026-06-15T09:00:00+04:00");
  });
});

describe("the UAE working week", () => {
  it("is open Monday to Thursday, a Friday morning, shut at weekends", () => {
    const d = (x: string) => openSpans(x, UAE_WEEK).length;
    expect([d("2026-12-21"), d("2026-12-24"), d("2026-12-25")])
      .toEqual([1, 1, 1]);
    expect(d("2026-12-26")).toBe(0); // Saturday
    expect(d("2026-12-27")).toBe(0); // Sunday
    expect(isOpen({ start: at("2026-12-25", 11),
      end: at("2026-12-25", 12) }, UAE_WEEK)).toBe(true);
    expect(isOpen({ start: at("2026-12-25", 12),
      end: at("2026-12-25", 13) }, UAE_WEEK)).toBe(false);
  });

  it("refuses a booking at the weekend or after hours", async () => {
    const { svc } = rig();
    const sat = await svc.book({ start: at("2026-12-26", 10), ...who });
    const late = await svc.book({ start: at("2026-12-21", 17), ...who });
    const over = await svc.book({ start: at("2026-12-21", 16, 45), ...who });
    expect(sat).toMatchObject({ ok: false, code: "outside-hours" });
    expect(late).toMatchObject({ ok: false, code: "outside-hours" });
    expect(over).toMatchObject({ ok: false, code: "outside-hours" });
  });

  it("honours the dates the client closes", async () => {
    const hours = { ...UAE_WEEK, closed: ["2026-12-21"] };
    const { svc } = rig({ hours });
    const r = await svc.book({ start: MON, ...who });
    expect(r).toMatchObject({ ok: false, code: "outside-hours" });
  });

  it("lists no slot on a weekend and none in the past", async () => {
    const { svc } = rig();
    const wk = await svc.slots(at("2026-12-26", 0), at("2026-12-28", 0));
    expect(wk).toHaveLength(0);
    const near = await svc.slots(NOW, NOW + 3 * 24 * 60 * MIN_MS);
    expect(near.every((s) => s.start >= NOW + 60 * MIN_MS)).toBe(true);
  });

  it("keeps a day's slots to the open hours", async () => {
    const { svc } = rig();
    const day = await svc.slots(at("2026-12-25", 0), at("2026-12-26", 0));
    expect(day).toHaveLength(6); // Friday 09:00 to 12:00, half hours
    expect(clock(day[0]?.start ?? 0)).toBe("09:00");
    expect(clock(day[5]?.start ?? 0)).toBe("11:30");
  });
});
