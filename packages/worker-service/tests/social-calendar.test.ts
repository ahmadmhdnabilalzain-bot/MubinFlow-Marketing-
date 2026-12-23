// The month's rules, one planted fault each (LEDGER 4wm, 4xb): the
// 5-working-day floor, the calendar spread for both packages, the
// hashtag limits, the 24-hour window with its 18-hour alert, and the
// capacity check.
import { describe, expect, it } from "vitest";
import {
  addDays, earliestFirstDay, firstDayFault, floorOf, formOf, gulfDay,
  gulfInstant, HOUR, planMonth, slotsOf, WINDOWS,
} from "../src/social-calendar";
import { checkHashtags, keptHashtags, limitOf } from "../src/social-hashtags";
import {
  ALERT_HOURS, capacityOf, deadlineOf, progressOf, queueMonth, workOf,
} from "../src/social-window";
import { settleFirstDay } from "../src/social-first-day";
import {
  addWorkingDays, isWorkingDay, workingDaysBetween,
} from "../src/social-work-days";
import { MIX1, MIX2, monthPieces } from "./social-month-kit";

const PAID = "2026-12-21T08:00:00.000Z";

describe("the 5-working-day floor", () => {
  it("offers the day 5 working days after payment, no earlier", () => {
    // paid Monday 21 Dec 12:00 Gulf: Tue Wed Thu Fri Mon = 28 Dec
    const floor = floorOf(PAID);
    expect(floor).toBe("2026-12-27T20:00:00.000Z");
    expect(earliestFirstDay(floor)).toBe("2026-12-28");
    expect(firstDayFault("2026-12-28", floor, true)).toBeNull();
    expect(firstDayFault("2026-12-29", floor, true)).toBeNull();
  });
  it("planted: a day inside the 5 working days is refused in words",
    () => {
      const floor = floorOf(PAID);
      const why = firstDayFault("2026-12-25", floor, true)!;
      expect(why).toMatch(/at least 5 working days after your payment/);
      expect(why).toMatch(/2026-12-28/);
      expect(firstDayFault("2026-12-21", floor, true)).not.toBeNull();
      expect(why).not.toMatch(/72/);
    });
  it("before payment it says 5 working days after you pay", () => {
    const why = firstDayFault("2026-12-22", floorOf(PAID), false)!;
    expect(why).toMatch(/5 working days after you pay/);
    expect(why).not.toMatch(/72/);
  });
  it("planted: a nonsense date is refused", () => {
    expect(firstDayFault("tomorrow", floorOf(PAID), false))
      .toMatch(/calendar/);
  });
  it("counts across a weekend: paid Thursday, the first day is the "
    + "following Thursday", () => {
    // Thu 24 Dec 10:00 Gulf: Fri(1) Mon(2) Tue(3) Wed(4) Thu(5)
    expect(earliestFirstDay(floorOf("2026-12-24T06:00:00Z")))
      .toBe("2026-12-31");
  });
  it("counts across a UAE public holiday: New Year's Day is not a "
    + "working day", () => {
    // paid Tue 29 Dec: Wed(1) Thu(2) [Fri 1 Jan holiday] Mon 4(3)
    // Tue 5(4) Wed 6(5); without the holiday it would be Tue 5
    expect(addWorkingDays("2026-12-29", 5)).toBe("2027-01-06");
    expect(isWorkingDay("2027-01-01")).toBe(false);
    expect(isWorkingDay("2026-12-26")).toBe(false);
    expect(isWorkingDay("2026-12-27")).toBe(false);
    expect(isWorkingDay("2026-12-28")).toBe(true);
    expect(earliestFirstDay(floorOf("2026-12-29T06:00:00Z")))
      .toBe("2027-01-06");
  });
  it("a payment on a weekend counts from the next working day",
    () => {
      // Sat 26 Dec: Mon(1) Tue(2) Wed(3) Thu(4) [Fri 1 Jan] Mon 4(5)
      expect(addWorkingDays("2026-12-26", 5)).toBe("2027-01-04");
    });
  it("a day chosen before paying that is now too early moves", () => {
    expect(settleFirstDay("2026-12-22", PAID))
      .toEqual({ day: "2026-12-28", moved: true });
    expect(settleFirstDay("2026-12-30", PAID))
      .toEqual({ day: "2026-12-30", moved: false });
  });
  it("working days are counted between two dates", () => {
    expect(workingDaysBetween("2026-12-21", "2026-12-28")).toBe(5);
    expect(workingDaysBetween("2026-12-29", "2027-01-06")).toBe(5);
  });
});

describe("the calendar spread", () => {
  for (const [name, mix, n] of [["package 1", MIX1, 16],
    ["package 2", MIX2, 30]] as const) {
    it(`${name}: ${n} pieces over four weeks by the monthly mix`, () => {
      const set = monthPieces(mix);
      expect(set).toHaveLength(n);
      const floor = floorOf(PAID);
      const slots = planMonth(set, "2026-12-28", floor);
      const week = (d: string) => Math.floor((Date.parse(d)
        - Date.parse("2026-12-28")) / (7 * 24 * HOUR));
      const perWeek = [0, 1, 2, 3].map((w) => set.filter((_p, i) =>
        week(slots[i]!.day) === w));
      for (const w of perWeek) {
        expect(w.length).toBeGreaterThanOrEqual(Math.floor(n / 4));
        expect(w.length).toBeLessThanOrEqual(Math.ceil(n / 4) + 1);
        const forms = w.map(formOf);
        for (const f of ["static", "carousel", "motion", "cinematic"]) {
          const m = mix[f as keyof typeof mix] / 4;
          const got = forms.filter((x) => x === f).length;
          expect(got).toBeGreaterThanOrEqual(Math.floor(m));
          expect(got).toBeLessThanOrEqual(Math.ceil(m));
        }
      }
      const all = set.map(formOf);
      for (const f of ["static", "carousel", "motion", "cinematic"]) {
        expect(all.filter((x) => x === f).length)
          .toBe(mix[f as keyof typeof mix]);
      }
      expect(slots[0]!.day).toBe("2026-12-28");
      for (const s of slots) {
        expect(Date.parse(s.publishAt)).toBeGreaterThanOrEqual(
          Date.parse(floor));
        expect(gulfDay(s.publishAt)).toBe(s.day);
      }
      const stamps = slots.map((s, i) => `${set[i]!.platform}${s.day}`);
      expect(new Set(stamps).size).toBe(n);
    });
  }
  it("times come from each platform's own windows, not one hour", () => {
    const set = monthPieces(MIX2);
    const slots = planMonth(set, "2026-12-28", floorOf(PAID));
    const times = new Set(slots.map((s) => s.time));
    expect(times.size).toBeGreaterThan(3);
    slots.forEach((s, i) => {
      expect(WINDOWS[set[i]!.platform]).toContain(s.time);
    });
  });
  it("a Friday late morning is moved to the evening window", () => {
    // 2026-12-25 is a Friday
    const p = monthPieces(MIX1)[0]!;
    const s = planMonth([{ ...p, platform: "linkedin" }], "2026-12-25",
      "2026-12-24T00:00:00Z")[0]!;
    expect(["08:30", "17:30"]).toContain(s.time);
  });
  it("every piece is also shared as a story, after the post", () => {
    const [s] = planMonth(monthPieces(MIX1), "2026-12-26", floorOf(PAID));
    expect(Date.parse(s!.storyAt)).toBeGreaterThan(
      Date.parse(s!.publishAt));
    expect(gulfDay(s!.storyAt)).toBe(s!.day);
  });
  it("the writer is asked for the month's mix on the right days", () => {
    const plan = slotsOf("2026-12-24", MIX2, 30);
    expect(plan).toHaveLength(30);
    const n = (f: string) => plan.filter((x) => x.form === f).length;
    expect([n("static"), n("carousel"), n("motion"), n("cinematic")])
      .toEqual([6, 8, 8, 8]);
    expect(plan.map((x) => x.day).sort()[0]).toBe("2026-12-24");
    expect(plan.every((x) => x.day <= addDays("2026-12-24", 27))).toBe(true);
  });
  it("follows the client's video split (4wn)", () => {
    const mix = { ...MIX2, motion: 3, cinematic: 13 };
    const plan = slotsOf("2026-12-24", mix, 30);
    expect(plan.filter((x) => x.form === "motion")).toHaveLength(3);
    expect(plan.filter((x) => x.form === "cinematic")).toHaveLength(13);
  });
  it("planted: the first piece never lands before the floor", () => {
    const set = monthPieces(MIX1);
    const floor = "2026-12-24T11:00:00.000Z"; // 15:00 Gulf
    const s = planMonth(set, "2026-12-24", floor)[0]!;
    expect(Date.parse(s.publishAt)).toBeGreaterThanOrEqual(
      Date.parse(floor));
    expect(gulfInstant("2026-12-24", s.time)).toBeTruthy();
  });
});

describe("hashtags", () => {
  const b = { business: "Kestrel Bakery", sector: "bakery",
    words: ["sourdough"] };
  it("keeps the limit of each platform", () => {
    expect(limitOf("instagram")).toBe(5);
    expect(limitOf("threads")).toBe(1);
    expect(limitOf("linkedin")).toBe(3);
    expect(limitOf("pinterest")).toBe(10);
  });
  it("accepts UAE, sector and brand tags", () => {
    const v = checkHashtags(["UAE", "#bakery", "#KestrelBakery"],
      "instagram", b);
    expect(v).toEqual({ ok: true, tags: ["#UAE", "#bakery",
      "#KestrelBakery"] });
  });
  it("planted: six tags on Instagram are refused in words", () => {
    const v = checkHashtags(["#UAE", "#bakery", "#Dubai", "#sourdough",
      "#KestrelBakery", "#bread"], "instagram", b);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.faults.join(" ")).toMatch(/at most 5/);
  });
  it("planted: two tags on Threads are refused", () => {
    const v = checkHashtags(["#UAE", "#bakery"], "threads", b);
    expect(v.ok).toBe(false);
  });
  it("planted: a banned tag and an unrelated tag are refused", () => {
    const v = checkHashtags(["#followforfollow", "#cryptocars", "#UAE"],
      "instagram", b);
    expect(v.ok).toBe(false);
    if (!v.ok) {
      expect(v.faults.join(" ")).toMatch(/#followforfollow is not allowed/);
      expect(v.faults.join(" ")).toMatch(/#cryptocars has nothing to do/);
    }
  });
  it("planted: no tags at all is refused", () => {
    expect(checkHashtags([], "instagram", b).ok).toBe(false);
    expect(checkHashtags(undefined, "instagram", b).ok).toBe(false);
  });
  it("an Arabic tag for the UAE is related", () => {
    expect(checkHashtags(["#الإمارات", "#bakery"], "instagram", b).ok)
      .toBe(true);
  });
});

describe("the 24-hour window and the 18-hour alert", () => {
  const m = queueMonth(PAID, 24);
  it("records a deadline 24 hours after payment", () => {
    expect(m.deadline).toBe(deadlineOf(PAID));
    expect(Date.parse(m.deadline) - Date.parse(m.paidAt)).toBe(24 * HOUR);
  });
  it("no alert before 18 hours; an alert at 18 while a piece is late",
    () => {
      const at = (h: number) => new Date(Date.parse(PAID) + h * HOUR)
        .toISOString();
      expect(progressOf({ ...m, made: 20 }, at(ALERT_HOURS - 1)).alertDue)
        .toBe(false);
      expect(progressOf({ ...m, made: 20 }, at(18)).alertDue).toBe(true);
      expect(progressOf({ ...m, made: 24 }, at(18)).alertDue).toBe(false);
      expect(progressOf({ ...m, made: 20, alerted: at(18) }, at(19))
        .alertDue).toBe(false);
    });
  it("says late only after 24 hours, and ready when all are made", () => {
    const at = (h: number) => new Date(Date.parse(PAID) + h * HOUR)
      .toISOString();
    expect(progressOf({ ...m, made: 3 }, at(10)).status).toBe("making");
    expect(progressOf({ ...m, made: 3 }, at(25)).status).toBe("late");
    expect(progressOf({ ...m, made: 24 }, at(25)).status).toBe("ready");
  });
});

describe("capacity before payment", () => {
  it("meets 24 hours when the queue is short", () => {
    expect(capacityOf(PAID, MIX1, { ahead: 0, perHour: 12 }).ok)
      .toBe(true);
  });
  it("follows the chosen split: more cinematic reels is more work", () => {
    const load = { ahead: 0, perHour: 4 };
    const motion = { ...MIX2, motion: 16, cinematic: 0 };
    const film = { ...MIX2, motion: 0, cinematic: 16 };
    expect(workOf(film)).toBeGreaterThan(workOf(motion));
    expect(capacityOf(PAID, motion, load).ok).toBe(true);
    expect(capacityOf(PAID, film, load).ok).toBe(false);
  });
  it("planted: a long queue moves the first day and says why", () => {
    const c = capacityOf(PAID, MIX2, { ahead: 100, perHour: 2 });
    expect(c.ok).toBe(false);
    if (!c.ok) {
      // ready after 91 h: 5 working days after that is later still
      expect(c.firstDay > "2026-12-28").toBe(true);
      expect(c.why).toMatch(/100 units of work ahead/);
      expect(c.why).toMatch(/5 working days after it is ready/);
    }
  });
});

describe("a bad hashtag never holds a post (22 December)", () => {
  const shop = { business: "MubinFlow - Marketing",
    sector: "marketing agency" };
  it("knows a word of the sector in a tag", () => {
    expect(checkHashtags(["#DigitalMarketing", "#UAE"], "instagram",
      shop).ok).toBe(true);
    expect(checkHashtags(["#agencylife"], "instagram", shop).ok)
      .toBe(false);
  });
  it("leaves out what is banned, double, unrelated or too many", () => {
    expect(keptHashtags(["#UAE", "#uae", "#viral", "#cryptocars",
      "#DubaiMarketing", "#marketing", "#mubinflow"], "linkedin", shop))
      .toEqual({ ok: true, tags: ["#UAE", "#DubaiMarketing",
        "#marketing"] });
    expect(keptHashtags(["#viral"], "instagram", shop).ok).toBe(false);
  });
});
