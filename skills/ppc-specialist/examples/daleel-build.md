# Campaign build (`campaign-build`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-10
- Author: `ppc-specialist`
- Status: signed off
- Built from: `paid-media-plan` v1, `copy-deliverable` v1,
  `keyword-map` v1
- Reviews: `marketing-analyst`: agree, 2026-12-11
- Sign-off: `performance-lead`, 2026-12-12
- Release: account manager and Khalid, 2026-12-13, level 1

Google Search, Abu Dhabi, built paused. Plan: AED 18,000 a month; goal
600 booked jobs a month at no more than AED 45 per booked job.

## 1. Account settings

- Currency AED; time zone Asia/Dubai; auto-tagging on; tracking
  template with UTM per the measurement pack; phone conversions
  counted at 60 seconds or more; WhatsApp click counted as a
  secondary action; booked job imported weekly as the primary.
- Attribution: data-driven; click window 30 days.
- Economics: 46% of leads become booked jobs, so AED 45 per booked job
  means at most AED 20.70 per lead (45 x 0.46). A one-off job of AED 290
  at 42% margin leaves AED 122, used as contribution (assumption from
  the measurement pack's method), so AED 45 is 37% of the first job and
  28% of the AED 160 twelve-month contribution per first-time customer
  ([break-even](../frameworks/break-even.md)).

## 2. Campaigns


- `DAL_SRCH_AD_AC-Repair_EN`: AED 220; Maximise conversions, no target
  for 30 days; Abu Dhabi emirate, presence only (service area is
  strict) [S48]; schedule 07:00 to 22:00 (dispatcher hours).
- `DAL_SRCH_AD_AC-Repair_AR`: AED 120; same settings; Arabic ads.
- `DAL_SRCH_AD_Brand_EN-AR`: AED 20; exact brand terms.
- Al Ain: separate build, AED 90 a day (reviews 4.1 from 73, lower
  ratings; fix review ask first).
- Spend check: AED 220 + 120 + 20 + 90 = AED 450 a day; times 30.4 is
  AED 13,680, with AED 4,320 left for Meta annual-contract campaign and
  a summer flex (the plan's AED 18,000 cap).

## 3. Keywords (AC repair, English)

- Phrase and exact: "ac repair abu dhabi", "air conditioner repair
  abu dhabi", "ac not cooling abu dhabi", "ac maintenance abu dhabi",
  "split ac service abu dhabi".
- Arabic: "تصليح مكيفات ابو ظبي" (AC repair Abu Dhabi), "صيانة مكيفات
  ابوظبي" (AC maintenance Abu Dhabi), "مكيف لا يبرد" (AC not cooling).
- Negatives (account level): jobs, vacancy, salary, course, training,
  free, diy, price list pdf, wholesale, "وظائف", "مجانا"; other
  emirates: dubai, sharjah, ajman.
- Broad match: none until 30 conversions a month and a test.

## 4. Ads (RSA, English; limits 30 and 90 characters [S26])

- Headlines (examples, each 30 characters or fewer):
  "AC Repair Abu Dhabi, 2hr Visit" (30), "Technician Within 2 Hours" (25),
  "Free Quote, Fixed Prices" (24), "Villa and Apartment AC Care" (27),
  "Rated 4.6 by 540 Customers" (26).
- Descriptions (90 or fewer): "Call or WhatsApp now. Licensed
  technicians across Abu Dhabi, 7am to 10pm. Clear price before work."
  (about 69).
- Arabic RSA (same limits): headline "تصليح مكيفات خلال ساعتين"
  (AC repair within two hours); description "اتصل أو راسلنا واتساب الآن.
  فنيون في أبوظبي من 7 صباحاً إلى 10 مساءً." (Call or WhatsApp us now.
  Technicians in Abu Dhabi, 7 am to 10 pm.)
- Final URL: repair page, with phone and WhatsApp buttons above the
  fold and a three-field form ([message match](../frameworks/message-match.md)).
- Claim "Rated 4.6 by 540 customers" matches the Business Profile:
  checked on the build date.

## 5. Assets

- Call asset with the dispatcher number, hours 07:00 to 22:00.
- Sitelinks: Emergency AC, Annual contract, Plumbing, Reviews.
- Callouts: "Same-day visits", "Fixed price quote", "Arabic and English".

## 6. Capacity control

- Mariam sets a daily job cap. If bookings hit 90% of technician
  capacity by 14:00, the agent pauses or cuts the Search budgets by 50%
  as a safe stop under a rule in the plan (capacity only), tells the
  performance lead and account manager, and restarting is a person's
  release.
- Summer peak: raise the Search budget no more than 20% a week.

## 7. Tracking verification

- Test call of 75 seconds logged; WhatsApp click logged; form logged;
  booked-job import tested with five rows; counts matched the sheet.

## 8. Launch conditions

- Go live Sunday 09:00; checks at hours 4, 24 and 72
  ([launch](../playbooks/launch-72h.md)); cap AED 450 a day in total
  for Search.

## Open items

| Item | Owner | Due |
| --- | --- | --- |
| Al Ain review request campaign before Al Ain budget | Mariam | 2026-12-20 |
| Which reading of the 600-job goal applies | `performance-lead` | 2026-12-12 |

## Hand-off

| To | What they do next | By |
| --- | --- | --- |
| `performance-lead` | Sign off; prepare for release | 2026-12-12 |
| `marketing-analyst` | Check call and booked-job imports | 2026-12-14 |
