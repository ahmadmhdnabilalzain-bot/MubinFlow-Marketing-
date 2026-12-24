# Campaign build (`campaign-build`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-08
- Author: `ppc-specialist`
- Status: signed off
- Built from: `paid-media-plan` v1, `copy-deliverable` v1,
  `design-deliverable` v1, `keyword-map` v1
- Reviews: `marketing-analyst`: agree, 2026-12-11
- Sign-off: `performance-lead`, 2026-12-12
- Release: Khalid (owner), 2026-12-13, level 1

## Account settings
- Platform: Google Ads; account name: Daleel Home Care Abu Dhabi;
  currency AED; time zone Asia/Dubai.
- Tracking template: auto-tagging on; UTM from the measurement pack's
  naming rules, `utm_campaign` equal to the campaign name.
- Conversions: booked job, primary (imported weekly); call of 60
  seconds or more, primary; WhatsApp click, secondary; quote form,
  secondary.
- Attribution: data-driven; click window 30 days.
- Economics: 46% of leads become booked jobs, so AED 45 per booked job
  means at most AED 20.70 per lead (45 x 0.46). A one-off job of AED 290
  at 42% margin leaves AED 122, used as contribution (assumption from
  the measurement pack's method); AED 45 is 37% of the first job and
  28% of the AED 160 twelve-month contribution per first-time customer
  ([break-even](../frameworks/break-even.md)).

## Campaign table
- `dal_auh_sal_goog_ac-repair_always` (English): objective sales;
  paused at upload; Maximise conversions, no target for 30 days; AED
  220 a day; start 2026-12-13; end Not applicable: always on; Abu Dhabi
  emirate, presence only because the service area is strict [S48];
  English; 07:00 to 22:00 daily; all devices; 149 booked jobs a month.
- `dal_auh_sal_goog_ac-repair-ar_always` (Arabic): sales; paused at
  upload; Maximise conversions, no target for 30 days; AED 120 a day;
  start 2026-12-13; end Not applicable: always on; Abu Dhabi emirate,
  presence only; Arabic; 07:00 to 22:00 daily; all devices; 81 booked
  jobs a month.
- `dal_auh_sal_goog_brand_always`: sales; paused at upload; Maximise
  conversions; AED 20 a day; start 2026-12-13; end Not applicable:
  always on; Abu Dhabi emirate, presence only; English and Arabic;
  07:00 to 22:00 daily; all devices; 30 booked jobs a month.
- `dal_aln_sal_goog_ac-repair_always`: sales; paused at upload;
  Maximise conversions, no target for 30 days; AED 90 a day; start
  2026-12-13; end Not applicable: always on; Al Ain, presence only;
  English; 07:00 to 22:00 daily; all devices; 61 booked jobs a month.
- Budget check: 220 + 120 + 20 + 90 = AED 450 a day; times 30.4 is AED
  13,680, leaving AED 4,320 for the Meta contract campaign and summer
  flex inside the AED 18,000 cap.

## Ad group or ad set table
- `kw-exact_search_en_auh`: exact core repair terms; automated bidding
  of its campaign; Search network only; optimisation event booked job;
  attribution window 30 days.
- `kw-phrase_search_en_auh`: phrase core repair terms; same bidding;
  Search only; booked job; 30 days.
- `kw-exact_search_ar_auh`: exact Arabic terms; same bidding; Search
  only; booked job; 30 days.
- `kw-phrase_search_ar_auh`: phrase Arabic terms; same bidding; Search
  only; booked job; 30 days.
- `kw-exact_search_en_aln`: Al Ain exact terms; same bidding; Search
  only; booked job; 30 days.

## Targeting detail
- Keywords, English, phrase and exact, from `keyword-map` v1 cluster
  ac-repair: "ac repair abu dhabi", "air conditioner repair abu
  dhabi", "ac not cooling abu dhabi", "ac maintenance abu dhabi", "split
  ac service abu dhabi".
- Keywords, Arabic, phrase and exact, from `keyword-map` v1 cluster
  ac-repair-ar: "تصليح مكيفات ابو ظبي" (AC repair Abu Dhabi), "صيانة
  مكيفات ابوظبي" (AC maintenance Abu Dhabi), "مكيف لا يبرد" (AC not
  cooling).
- Negatives, account level, broad match: jobs, vacancy, salary, course,
  training, free, diy, wholesale; Arabic "وظائف" (jobs), "مجانا"
  (free), each with its English gloss; other emirates dubai, sharjah,
  ajman.
- Broad match: none; allowed only after the volume in
  [bidding](../frameworks/bidding.md) and a test.
- Audiences: Not applicable: Search campaigns; no audiences attached.
- Exclusions: none beyond the negatives above.

## Ads
- English RSA: final URL
  https://daleelhome.example/ac-repair-abu-dhabi (UTM added by the
  tracking template); headlines (limit 30
  [S26]) "AC Repair Abu Dhabi, 2hr Visit" (30), "Technician Within 2
  Hours" (25), "Free Quote, Fixed Prices" (24), "Villa and Apartment
  AC Care" (27), "Rated 4.6 by 540 Customers" (26); description (limit
  90) "Call or WhatsApp now. Technicians across Abu Dhabi, 7am-10pm.
  Price before work." (79), "Free quote with a fixed price. Villa
  and apartment AC care in Abu Dhabi." (72); assets Not applicable: text
  ad; call to action: call or WhatsApp now; language English; from
  `copy-deliverable` v1.
- Arabic RSA: final URL
  https://daleelhome.example/ar/ac-repair-abu-dhabi (UTM added by the
  tracking template); headlines
  "تصليح مكيفات خلال ساعتين" (AC repair within two hours, 24),
  "عرض سعر مجاني بسعر ثابت" (Free quote at a fixed price, 23),
  "صيانة مكيفات للفلل والشقق" (AC care for villas and apartments,
  25); descriptions
  "اتصل أو راسلنا واتساب الآن. فنيون في أبوظبي من 7 صباحاً إلى 10 مساءً."
  (Call or WhatsApp us now. Technicians in Abu Dhabi, 7 am to 10 pm.
  69),
  "احصل على عرض سعر مجاني قبل بدء العمل. خدمة للفلل والشقق في أبوظبي."
  (Get a free quote before work starts. For villas and apartments in Abu
  Dhabi, 66); assets Not applicable: text ad; call to action: call or WhatsApp
  now; language Arabic; from `copy-deliverable` v1.
- Message match: the page repeats the two-hour promise, shows call and
  WhatsApp buttons above the fold and a three-field form; the "4.6 by
  540" claim matches the Business Profile on 2026-12-08.

## Extensions and assets
- Call asset: the dispatcher number, hours 07:00 to 22:00; URL Not
  applicable: a phone number.
- Sitelinks: Emergency AC `https://daleelhome.example/emergency`;
  Annual contract `https://daleelhome.example/annual-contract`;
  Plumbing `https://daleelhome.example/plumbing`; Reviews
  `https://daleelhome.example/reviews`.
- Callouts: "Same-day visits", "Fixed price quote", "Arabic and
  English"; URL Not applicable: text only.

## Tracking verification
- Booked-job import, Google Ads conversion action: tested 2026-12-09 by
  `marketing-analyst`; five rows matched the dispatcher's sheet;
  evidence in the build folder.
- Call tracking number, call conversion tag: tested 2026-12-09 by
  `marketing-analyst`; a 75-second call logged; evidence in the folder.
- WhatsApp click and quote form events: tested 2026-12-09 by
  `marketing-analyst`; both logged; evidence in the folder.

## Policy review
- Sector category: home services; no restricted terms found.
- Permits or approvals: Not applicable: none is required in the ad.

## Launch conditions
- Go live 2026-12-13 09:00 after Khalid's release.
- Checks at hours 4, 24 and 72 ([launch](../playbooks/launch-72h.md)).
- Stop rules: a day above the platform's
  day maximum, broken tracking, or a
  policy problem: the agent pauses its own campaigns as a safe stop and
  tells the performance lead and account manager. Capacity: Mariam
  sets a daily job cap; if bookings reach 90% of technician capacity
  by 14:00 the agent proposes a 20% cut of Search budgets for the client's
  release (level 1).
- Seasonal rule: the summer peak, April to September, may raise budgets
  by at most 20% a week; each raise is prepared for release.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| Which reading of the 600-job goal applies | `performance-lead` | 2026-12-12 |
| Al Ain review request before Al Ain budget | Mariam, dispatcher | 2026-12-20 |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `marketing-analyst` | Check call and booked-job imports | 2026-12-14 |
