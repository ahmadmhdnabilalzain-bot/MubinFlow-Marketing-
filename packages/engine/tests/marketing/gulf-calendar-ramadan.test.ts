import { describe, expect, it } from "vitest";
import { gulfPostingHours, gulfRamadan } from "../../src/marketing";
import type { GulfAnnouncement } from "../../src/marketing";

const ann = (event: GulfAnnouncement["event"], date: string, hijriYear: number)
  : GulfAnnouncement => ({ country: "ae", event, hijriYear, date,
  source: "stand-in notice", announcedOn: "2026-01-01" });
const at = (date: string, announcements: GulfAnnouncement[] = []) => {
  const r = gulfRamadan({ country: "ae", date, announcements });
  if (!r.ok) throw new Error(r.message);
  return r;
};

describe("is a date in Ramadan", () => {
  it("is out, maybe or in around the start of 2027", () => {
    // Ramadan 1448 is expected from Mon 8 Feb 2027, window 7 to 9 Feb.
    expect(["2027-02-06", "2027-02-07", "2027-02-08", "2027-02-09",
      "2027-02-10"].map((d) => at(d).state))
      .toEqual(["out", "maybe", "maybe", "in", "in"]);
  });
  it("is out, maybe or in around the end", () => {
    // Last day expected Mon 8 Mar, window 7 to 9 Mar; Eid on the 9th.
    expect(["2027-03-06", "2027-03-07", "2027-03-08", "2027-03-09",
      "2027-03-10"].map((d) => at(d).state))
      .toEqual(["in", "in", "maybe", "maybe", "out"]);
  });
  it("numbers the day on the expected dates", () => {
    // 8 Feb is day 1, so 20 Feb is day 13 and 8 Mar is day 29.
    expect(at("2027-02-20").ramadan).toMatchObject({ day: 13, length: 29,
      hijriYear: 1448 });
    expect(at("2027-03-08").ramadan!.day).toBe(29);
    expect(at("2027-02-07").ramadan!.day).toBeNull();
  });
  it("answers out with no Ramadan for a date far from one", () => {
    expect(at("2026-12-10")).toEqual({ ok: true, state: "out",
      ramadan: null });
  });
  it("is exact once start and Eid are announced", () => {
    // Ramadan 2026: began Wed 18 Feb, Eid Fri 20 Mar, so 30 days and
    // the last day was Thu 19 Mar.
    const a = [ann("ramadan-start", "2026-02-18", 1447),
      ann("eid-al-fitr", "2026-03-20", 1447)];
    expect(at("2026-02-18", a)).toMatchObject({ state: "in" });
    expect(at("2026-03-19", a).ramadan).toMatchObject({ state: "in",
      day: 30, length: 30 });
    expect(at("2026-03-20", a).state).toBe("out");
    expect(at("2026-02-17", a).state).toBe("out");
  });
  it("refuses a bad request and a date outside the table", () => {
    expect(gulfRamadan({ country: "ae", date: "soon" })).toMatchObject(
      { ok: false, code: "invalid-request" });
    expect(gulfRamadan({ country: "ae", date: "2020-04-24" })).toMatchObject(
      { ok: false, code: "outside-table" });
  });
});

const hours = (over: object) => {
  const r = gulfPostingHours({ country: "ae", date: "2027-02-20",
    audience: "consumer", ...over } as never);
  if (!r.ok) throw new Error(r.message);
  return r.hours;
};

describe("posting hours", () => {
  it("opens the consumer window an hour after iftar", () => {
    // Iftar 17:55: window opens 18:55, runs to 01:00; 17:25 to 18:25 is
    // avoided.
    const h = hours({ iftar: "17:55" });
    expect(h.ramadan).toBe("in");
    expect(h.windows).toEqual([{ from: "18:55", to: "01:00",
      endsNextDay: true, note: expect.any(String) }]);
    expect(h.avoid).toEqual([{ from: "17:25", to: "18:25",
      note: expect.any(String) }]);
  });
  it("opens at 20:30 when no iftar time is given, and says so", () => {
    const h = hours({});
    expect(h.windows[0]).toMatchObject({ from: "20:30", to: "01:00" });
    expect(h.notes.join(" ")).toContain("20:30");
  });
  it("gives a late-morning B2B window in Ramadan", () => {
    expect(hours({ audience: "b2b" }).windows[0]).toMatchObject(
      { from: "10:00", to: "13:00" });
  });
  it("gives a morning B2B window outside Ramadan, and the prayer gap", () => {
    const h = hours({ audience: "b2b", date: "2026-12-18" });
    expect(h.ramadan).toBe("out");
    expect(h.windows[0]).toMatchObject({ from: "09:00", to: "12:00" });
    expect(h.avoid[0]).toMatchObject({ from: "12:30", to: "14:00" });
  });
  it("keeps the prayer gap to Fridays", () => {
    expect(hours({ audience: "b2b", date: "2026-12-14" }).avoid)
      .toEqual([]);
  });
  it("invents no consumer window outside Ramadan", () => {
    const h = hours({ date: "2026-12-14" });
    expect(h.windows).toEqual([]);
    expect(h.notes.join(" ")).toContain("audience");
    expect(h.basis).toBe("judgement");
  });
  it("flags the lunar window at the start of Ramadan", () => {
    const h = hours({ date: "2027-02-08" });
    expect(h.ramadan).toBe("maybe");
    expect(h.notes.join(" ")).toContain("lunar window");
  });
  it("refuses an iftar time that is not a time", () => {
    expect(gulfPostingHours({ country: "ae", date: "2027-02-20",
      audience: "consumer", iftar: "25:00" })).toMatchObject(
      { ok: false, code: "invalid-request" });
  });
});
