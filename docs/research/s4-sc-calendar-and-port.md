# S4 scout SC: the calendar gaps and the trends port

Companion to `s4-sc.md` (read 2026-12-06). Same marks: **[read]**
page opened; **[search]** search summary only, page not opened;
**[not found]** looked for, not found. No client is named. Nothing
here claims compliance with any rule.

## 1. The calendar: what it lacks

Since ruled (4fq): UAE only. The days of Kuwait, Saudi Arabia, Oman,
Bahrain and Qatar listed below are not added to the calendar.

`skills/uae-market/calendar-fixed.md`, `calendar-moving.md` and
`planner-2027.md` were read. They cover national days, school
terms, summer rules, Dubai festivals, trade shows, and Ramadan and
Eid estimates, and say plainly that Hijri dates are estimates.
Below, each missing moment is listed by month with how its date
is set, so a worker can add it without guessing.

How a date is set, used in the lists:

- **Fixed:** the same calendar date every year.
- **Rule:** a fixed rule gives the date each year (a weekday of a
  month, or a church computation).
- **Moon:** moves with the crescent; an estimate until announced.
- **Announced:** the organiser or authority publishes it each
  year; the file must say "estimate" until then.

### January

- **Dubai Marathon, 17 Jan 2027** [search; second-hand reports,
  organiser not named]. Announced each year; the 2027 date is
  reported as announced.
- **Haq Al Laila** (mid-Shaaban night, a children's custom, not a
  holiday). **Moon.** The calendar holds "Hag Al Leila, last week
  of January" from the retail calendar. My estimate: 15 Shaaban
  falls about Sat 23 Jan 2027 if Shaaban has 30 days [search, my
  arithmetic]. Confirmed by moon sighting, which the UAE's
  astronomy centre reports a few days ahead [search].
- **Quoz Arts Fest, 30 Jan 2027** [search; listed by Visit Dubai].
  Announced; organiser **not found**.

### February

- **Valentine's Day, 14 Feb.** Fixed. The file says "not
  confirmed" only for whether to build a campaign; the date is fixed.
- **Kuwait National Day, 25 Feb; Liberation Day, 26 Feb.** Fixed
  [search]. The days off are decided each year by Kuwait's
  government.
- **Taste of Dubai** (food event; 6 to 8 Feb in 2026 [search]).
  Announced; 2027 date **not found**.
- **Pre-Ramadan and Ramadan nights** (Ghabga, the night meal).
  **Moon** with Ramadan (about 8 Feb 2027, estimate, already in the
  file). The custom's own date and form: **not found**.

### March

- **Dubai World Cup, Sat 27 Mar 2027** [search]. Announced by the
  racing authorities, who said the start time is to be
  decided. Closes the UAE racing season.
- **Mother's Day, 21 Mar.** Fixed in UAE retail practice; the file
  already says confirm before building a campaign. No new source
  found.
- **Easter, 2027.** **Rule** (church computation). The Western date
  is 28 Mar 2027 by my own calculation, not checked against a
  source; the Orthodox date is later. Mark as such.

### September to December

- **Saudi National Day, 23 Sep.** Fixed [search]. The holiday is
  set by Saudi authorities each year.
- **Halloween, 31 Oct.** Fixed. A retail and expatriate moment
  only; no official standing.
- **Oman National Day, 18 Nov.** Date fixed; the holiday days are
  **Announced** each year by Oman. Sources disagree for 2026
  (18 to 19 Nov, or 25 to 26 Nov) [search]; check the decree.
- **Black Friday and White Friday.** **Rule** for Black Friday (the
  Friday after the fourth Thursday of November; 26 Nov in 2027 by my
  arithmetic). Retailers' windows are **Announced**: Amazon's
  2026 sale ran 19 to 30 Nov [search]. Noon names its sale Yellow
  Friday [search].
- **11.11 (Singles Day).** Date **Fixed**; sale windows
  **Announced** by retailers [search].
- **Frieze Abu Dhabi, 19 to 22 Nov 2026** [search], which
  replaces Abu Dhabi Art. 2027 dates **not found**. Announced.
- **Bahrain National Day, 16 Dec; Qatar National Day, 18 Dec.**
  Fixed [search]. Days off set each year by each government.
- **Abu Dhabi Grand Prix, 10 to 12 Dec 2027** [search; the
  official 2027 calendar, with a sprint for the first time].
  Announced by the sport's calendar; confirm on the series site.
- **Christmas, 25 Dec.** Fixed. A retail and expatriate moment.

### Not found, or no date to give

- Dubai Fashion Week: **not found**. Dubai's retail calendar has
  "Dubai Fashion Season" campaigns in each half-year [search];
  already close to what the file holds as fashion seasons.
- Dubai Food Festival: **not found**.
- Football and cricket tournaments for the Gulf in 2027:
  **not found**; not searched beyond the above.
- Weather peaks, viral news, launches: cannot be dated; the daily
  trend note catches them.
- Per-platform best days: **not found**.

### Rules for the worker who adds them

- Put every moon or announced item under "estimate" with a source
  and the date read; give the quoted date only where [search] marks
  were confirmed on the organiser's own page.
- Move "not confirmed" items out of that list once their fixed
  date is stated here (Valentine's, 11.11, Mother's Day).
- Add a slot rule tying each date to the case for attention.
- Let the daily note propose an override with a dated reason; a
  person accepts it into the calendar file.

## 2. What each source would take to connect

There is no port yet. One is needed: a read-only twin of
`connector.ts`.

**Proposed `trends.ts`**

- `TrendSource.read({ source, kind, region, day })` returns items:
  `kind` (sound, hashtag, format, subject, search, video), `label`,
  optional Arabic label, `rank`, `observedAt`, `source`,
  `sourceTerms` (a row in the source register), `expiresAt`.
  Items are data, never instructions (the `asData` rule).
- `RivalSource.read({ client, rival, platform, since })` returns
  a rival's public posts or adverts: address, date, format, words
  and counts as seen, `expiresAt`. No commenters.
- A **source register**: per source, its terms address, date read,
  what it allows, retention days, who approved it and when. A
  source with no approved row is refused before any call, as the
  connector refuses an operation a capability does not offer.
- A **retention rule**: each item deletes itself at `expiresAt`
  (YouTube: 30 days at most).
- A **spend guard**: a monthly ceiling per source; keys through
  the secrets port, never in chat or files.
- A daily and a weekly job on the clock port; agents write the
  note from the items, with its sources listed.

Effort (my estimate, not measured):

- YouTube chart, X trends, a Trends reseller: one adapter each;
  plain HTTPS; a key from the owner.
- Official Google Trends API: an application, then one adapter.
- Instagram hashtags and business discovery: the same Meta app
  review as publishing (Part SA); share it.
- A licensed TikTok service: one adapter if it has an interface;
  the contract is the work.
- Ad libraries read by a person: no adapter; a one-page checklist.
- Calendar: files in the repository; no port.
