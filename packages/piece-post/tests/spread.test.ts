import { describe, expect, it } from "vitest";
import { periodSlots } from "../src/period";

const perDay = (slots: { date: string }[]) => {
  const n = new Map<string, number>();
  for (const s of slots) n.set(s.date, (n.get(s.date) ?? 0) + 1);
  return [...n.values()];
};

describe("more posts than days", () => {
  it("spreads the extra ones over the days", () => {
    const slots = periodSlots("2027-01-01-30d", 45);
    expect(slots).toHaveLength(45);
    expect(perDay(slots)).toHaveLength(30);
    expect(Math.max(...perDay(slots))).toBe(2);
    expect(new Set(slots.map((s) => `${s.date} ${s.time}`)).size).toBe(45);
    expect(slots.at(-1)!.date).toBe("2027-01-30");
  });

  it("keeps the days left of a period already running", () => {
    const slots = periodSlots("2027-01-01-30d", 9, "23:30", "2027-01-28");
    expect(perDay(slots)).toEqual([3, 3, 3]);
    expect(new Set(slots.map((s) => `${s.date} ${s.time}`)).size).toBe(9);
    expect(slots.every((s) => /^([01]\d|2[0-3]):30$/.test(s.time)))
      .toBe(true);
  });
});
