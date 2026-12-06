# Campaign build (`campaign-build`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-10
- Author: `ppc-specialist`
- Status: signed off
- Built from: `paid-media-plan` v1, `copy-deliverable` v1,
  `design-deliverable` v1, `keyword-map` v1
- Reviews: `marketing-analyst`: agree, 2026-12-11
- Sign-off: `performance-lead`, 2026-12-12
- Release: account manager and Khalid, 2026-12-13, level 1

## Account settings
- Google Ads, Abu Dhabi account; currency AED; time zone Asia/Dubai.
- Auto-tagging on; UTM from the measurement pack's naming rules; the
  campaign name equals `utm_campaign`.
- Attribution: data-driven, 30-day click. Calls of 60 seconds or more
  count; a WhatsApp click is a secondary action; booked jobs are
  imported weekly and are the primary action.
- Economics: 46% of leads become booked jobs, so AED 45 per booked job
  means at most AED 20.70 per lead (45 x 0.46). A one-off job of AED 290
  at 42% margin leaves AED 122, used as contribution (assumption from
  the measurement pack's method); AED 45 is 37% of the first job and
  28% of the AED 160 twelve-month contribution per first-time customer
  ([break-even](../frameworks/break-even.md)).

## Campaign table
- `dal_auh_sal_goog_ac-repair_always` (English): AED 220 a day;
  Maximise conversions, no target for 30 days; Abu Dhabi emirate,
  presence only because the service area is strict [S48]; schedule
  07:00 to 22:00; paused at upload.
- `dal_auh_sal_goog_ac-repair-ar_always` (Arabic): AED 120 a day; same
  settings.
- `dal_auh_sal_goog_brand_always`: AED 20 a day; exact brand terms.
- `dal_aln_sal_goog_ac-repair_always`: Al Ain; AED 90 a day (reviews
  4.1 from 73, so the review request goes first).
- Check: 220 + 120 + 20 + 90 = AED 450 a day, 30.4 days is AED 13,680,
  leaving AED 4,320 for the Meta contract campaign and summer flex
  inside the AED 18,000 cap.

## Ad group or ad set table
- `kw-exact_search_en_auh` and `kw-phrase_search_en_auh`: the core
  repair terms, one theme per group.
- `kw-exact_search_ar_auh` and `kw-phrase_search_ar_auh`: the Arabic
  terms.
- `kw-exact_search_en_aln`: Al Ain terms.

## Targeting detail
- Phrase and exact, English: "ac repair abu dhabi", "air conditioner
  repair abu dhabi", "ac not cooling abu dhabi", "ac maintenance abu
  dhabi", "split ac service abu dhabi".
- Arabic: "تصليح مكيفات ابو ظبي" (AC repair Abu Dhabi), "صيانة مكيفات
  ابوظبي" (AC maintenance Abu Dhabi), "مكيف لا يبرد" (AC not cooling).
- Negatives, account level: jobs, vacancy, salary, course, training,
  free, diy, wholesale, "وظائف", "مجانا"; other emirates: dubai,
  sharjah, ajman. Broad match: none until the volume in
  [bidding](../frameworks/bidding.md) and a test.

## Ads
- English RSA (30 and 90 character limits [S26]): headlines "AC
  Repair Abu Dhabi, 2hr Visit" (30), "Technician Within 2 Hours" (25),
  "Free Quote, Fixed Prices" (24), "Villa and Apartment AC Care" (27),
  "Rated 4.6 by 540 Customers" (26). Description: "Call or WhatsApp now.
  Licensed technicians across Abu Dhabi, 7am to 10pm. Clear price
  before work." (about 69).
- Arabic RSA: headline "تصليح مكيفات خلال ساعتين" (AC repair within two
  hours); description "اتصل أو راسلنا واتساب الآن. فنيون في أبوظبي من 7
  صباحاً إلى 10 مساءً." (Call or WhatsApp us now. Technicians in Abu
  Dhabi, 7 am to 10 pm.)
- Final URL: the repair page, with call and WhatsApp buttons above the
  fold and a three-field form ([message match](../frameworks/message-match.md)).
  Copy from `copy-deliverable` v1. The "4.6 by 540" claim matches the
  Business Profile on the build date.

## Extensions and assets
- Call asset with the dispatcher number, hours 07:00 to 22:00.
- Sitelinks: Emergency AC, Annual contract, Plumbing, Reviews.
- Callouts: "Same-day visits", "Fixed price quote", "Arabic and English".

## Tracking verification
- 2026-12-09, `marketing-analyst`: test call of 75 seconds logged;
  WhatsApp click logged; form logged; booked-job import tested with
  five rows; counts matched the dispatcher's sheet. Evidence attached
  to the build.

## Policy review
- Sector: home services; no restricted terms. Not applicable: no
  permit or licence number is required in the ad.

## Launch conditions
- Go live Sunday 2026-12-13 at 09:00 after the release above; checks at
  hours 4, 24 and 72 ([launch](../playbooks/launch-72h.md)); Search cap
  AED 450 a day in total.
- Capacity: Mariam sets a daily job cap. If bookings reach 90% of
  technician capacity by 14:00, the agent pauses or cuts Search budgets
  by 50% as a safe stop under this rule, tells the performance lead and
  account manager, and restarting is a person's release.
- Summer peak: any raise is prepared for release, up to 20% a week.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| Which reading of the 600-job goal applies | `performance-lead` | 2026-12-12 |
| Al Ain review request before Al Ain budget | Mariam | 2026-12-20 |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `marketing-analyst` | Check call and booked-job imports | 2026-12-14 |
