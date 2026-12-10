/* Gulf calendar facts: working weeks, fixed days, moving days.
 *
 * Sources, read 2026-12-10:
 * - u.ae "List of holidays" (updated 29 Oct 2026): UAE public
 *   holidays for both sectors: New Year 1 Jan; Eid al-Fitr 1 to 3
 *   Shawwal, and day 30 of Ramadan when the month has 30 days; Arafat
 *   Day 9 Dhu al-Hijjah; Eid al-Adha 10 to 12; Hijri New Year 1
 *   Muharram; Prophet's birthday 12 Rabi al-Awwal; National Day 2 and
 *   3 December. Islamic holidays follow moon sighting. Cabinet
 *   Resolution 27 of 2024, article 3: a holiday on a weekend or on
 *   another holiday is not moved.
 * - skills/uae-market (calendar-fixed, calendar-moving, working-week)
 *   and skills/gcc-markets (saudi-calendar and the country files),
 *   which cite the federal weekend change of January 2022, Saudi
 *   Sunday to Thursday week, Founding Day 22 Feb, National Day 23 Sep.
 * Where the pages differ the stricter reading is used. Rows marked
 * `confirm` rest on a secondary source or on the gcc-markets files,
 * which mark them unverified: the lead or the client must confirm them
 * before a client document states them. */

export const GULF_COUNTRIES = ["ae", "sa", "kw", "qa", "bh", "om"] as const;
export type GulfCountry = (typeof GULF_COUNTRIES)[number];

/** Weekday numbers: 0 Sunday to 6 Saturday. */
export type GulfWeek = {
  weekend: readonly number[];
  /** The weekend before `weekendFrom`, where the week changed. */
  before?: { until: string; weekend: readonly number[] };
  halfDays: readonly { weekday: number; endsAt: string }[];
  utcOffsetHours: number;
  name: string;
  nameAr: string;
  /** True where the row is not yet confirmed from a primary page. */
  confirm: boolean;
  note: string;
};

export const GULF_WEEKS: Readonly<Record<GulfCountry, GulfWeek>> = {
  ae: { weekend: [6, 0], halfDays: [{ weekday: 5, endsAt: "12:00" }],
    before: { until: "2021-12-31", weekend: [5, 6] },
    utcOffsetHours: 4, name: "United Arab Emirates",
    nameAr: "الإمارات العربية المتحدة", confirm: false,
    note: "Federal and Dubai government: Saturday and Sunday off from "
      + "January 2022, Friday to 12:00. Sharjah government and many "
      + "private firms differ: ask the client." },
  sa: { weekend: [5, 6], halfDays: [], utcOffsetHours: 3,
    name: "Saudi Arabia", nameAr: "المملكة العربية السعودية",
    confirm: false, note: "Sunday to Thursday week, Friday and Saturday "
      + "off." },
  kw: { weekend: [5, 6], halfDays: [], utcOffsetHours: 3, name: "Kuwait",
    nameAr: "الكويت", confirm: true,
    note: "Friday and Saturday weekend, to confirm." },
  qa: { weekend: [5, 6], halfDays: [], utcOffsetHours: 3, name: "Qatar",
    nameAr: "قطر", confirm: true,
    note: "Sunday to Thursday week, to confirm." },
  bh: { weekend: [5, 6], halfDays: [], utcOffsetHours: 3,
    name: "Bahrain", nameAr: "البحرين", confirm: false,
    note: "Friday and Saturday weekly holidays (gcc-markets, S29)." },
  om: { weekend: [5, 6], halfDays: [], utcOffsetHours: 4, name: "Oman",
    nameAr: "سلطنة عُمان", confirm: true,
    note: "Friday and Saturday weekend, to confirm." },
};

/** A day that falls on the same Gregorian date each year. */
export type GulfFixed = {
  id: string;
  country: GulfCountry;
  month: number;
  day: number;
  /** Consecutive days, from `day`; 1 for a single day. */
  days: number;
  name: string;
  nameAr: string;
  /** False for a content moment that is not a day off. */
  holiday: boolean;
  /** Saudi civil-service rule: a Friday goes to the Thursday before,
   * a Saturday to the Sunday after. */
  compensate?: boolean;
  confirm: boolean;
};

const fx = (country: GulfCountry, id: string, month: number, day: number,
  days: number, name: string, nameAr: string, holiday = true,
  confirm = false, compensate = false): GulfFixed => ({ id, country, month,
  day, days, name, nameAr, holiday, confirm,
  ...(compensate ? { compensate } : {}) });

export const GULF_FIXED: readonly GulfFixed[] = [
  fx("ae", "new-year", 1, 1, 1, "New Year", "رأس السنة الميلادية"),
  fx("ae", "national-day", 12, 2, 2, "National Day (Eid Al Etihad)",
    "اليوم الوطني (عيد الاتحاد)"),
  fx("ae", "flag-day", 11, 3, 1, "Flag Day", "يوم العلم", false),
  fx("ae", "commemoration-day", 11, 30, 1, "Commemoration Day",
    "يوم التذكار", false),
  fx("sa", "founding-day", 2, 22, 1, "Founding Day", "يوم التأسيس"),
  fx("sa", "national-day", 9, 23, 1, "National Day",
    "اليوم الوطني", true, false, true),
  fx("kw", "new-year", 1, 1, 1, "New Year", "رأس السنة الميلادية",
    true, true),
  fx("kw", "national-day", 2, 25, 1, "National Day", "العيد الوطني",
    true, true),
  fx("kw", "liberation-day", 2, 26, 1, "Liberation Day", "يوم التحرير",
    true, true),
  fx("qa", "national-day", 12, 18, 1, "National Day", "اليوم الوطني",
    true, true),
  fx("bh", "new-year", 1, 1, 1, "New Year", "رأس السنة الميلادية",
    true, true),
  fx("bh", "national-day", 12, 16, 2, "National Day", "اليوم الوطني",
    true, true),
  fx("om", "new-year", 1, 1, 1, "New Year", "رأس السنة الميلادية",
    true, true),
  fx("om", "national-day", 11, 18, 1, "National Day", "العيد الوطني",
    true, true),
];

export const GULF_MOVING_IDS = ["ramadan-start", "ramadan-end",
  "eid-al-fitr", "arafat-day", "eid-al-adha", "hijri-new-year",
  "prophets-birthday"] as const;
export type GulfMovingId = (typeof GULF_MOVING_IDS)[number];

/** A moving day by the Hijri calendar. */
export type GulfMovingDef = {
  id: GulfMovingId;
  month: number;
  day: number;
  /** Holiday days from the first, for a country that gives the day off. */
  days: number;
  name: string;
  nameAr: string;
};

export const GULF_MOVING: readonly GulfMovingDef[] = [
  { id: "ramadan-start", month: 9, day: 1, days: 0,
    name: "Ramadan begins", nameAr: "بداية شهر رمضان" },
  { id: "ramadan-end", month: 9, day: 0, days: 0,
    name: "Last day of Ramadan", nameAr: "آخر يوم من رمضان" },
  { id: "eid-al-fitr", month: 10, day: 1, days: 3,
    name: "Eid al-Fitr", nameAr: "عيد الفطر" },
  { id: "arafat-day", month: 12, day: 9, days: 1,
    name: "Arafat Day", nameAr: "يوم عرفة" },
  { id: "eid-al-adha", month: 12, day: 10, days: 3,
    name: "Eid al-Adha", nameAr: "عيد الأضحى" },
  { id: "hijri-new-year", month: 1, day: 1, days: 1,
    name: "Hijri New Year", nameAr: "رأس السنة الهجرية" },
  { id: "prophets-birthday", month: 3, day: 12, days: 1,
    name: "Prophet's birthday", nameAr: "المولد النبوي الشريف" },
];

/** Which moving days give a day off, by country. The UAE list is from
 * u.ae; the others are first-pass and need confirming. */
export const GULF_MOVING_HOLIDAYS: Readonly<Record<GulfCountry,
  readonly GulfMovingId[]>> = {
  ae: ["eid-al-fitr", "arafat-day", "eid-al-adha", "hijri-new-year",
    "prophets-birthday"],
  sa: ["eid-al-fitr", "arafat-day", "eid-al-adha"],
  kw: ["eid-al-fitr", "arafat-day", "eid-al-adha", "hijri-new-year"],
  qa: ["eid-al-fitr", "eid-al-adha"],
  bh: ["eid-al-fitr", "arafat-day", "eid-al-adha", "hijri-new-year"],
  om: ["eid-al-fitr", "arafat-day", "eid-al-adha", "hijri-new-year"],
};
