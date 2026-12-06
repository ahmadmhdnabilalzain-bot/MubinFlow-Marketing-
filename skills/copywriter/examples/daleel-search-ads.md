# Copy deliverable (`copy-deliverable`)

- Client: Daleel Home Care (fictional)
- Version: v2, 2026-12-06
- Author: `copywriter`
- Status: in review
- Built from: `brand-guidelines` v1, `creative-brief` v1,
  `creative-direction` v1,
  `paid-media-plan` v1, `keyword-map` v2, `landing-page-spec` v1
- Reviews: `ppc-specialist`: agree, 2026-12-06
- Sign-off: `creative-director`, Not known: date, set when the creative
  director signs off after review
- Client approval: Not known: Khalid, owner, requested with this
  deliverable; the reply is filed with the claims log
- Release: Not known: a person releases after sign-off, at level 1

## Brief
- Job: paid ad copy, variant matrix (search).
- Reader: a villa or flat resident in Abu Dhabi whose AC stopped
  cooling, searching on a phone in the afternoon heat.
- Awareness stage: product; the query holds a service and a city, and
  reviews show they compare firms on waiting time.
- Single action: send the WhatsApp booking message.
- Language and address: English and Arabic, one ad each; Arabic uses
  the masculine singular imperative ("احجز") chosen once for Daleel's
  mixed household audience, with no gendered wording about the reader.
- UTM: utm_source=google, utm_medium=cpc,
  utm_campaign=dal_auh_sal_goog_ac-repair, utm_content=c0412_rsa.
- Names: campaign `dal_auh_sal_goog_ac-repair_always`; ad groups
  `kw-phrase_search_en_auh` and `kw-phrase_search_ar_auh`.

## Voice of customer
- Phrases used: "He called before coming and wore shoe covers" (Google
  review, 2026-10-12; seven reviews mention a call before arrival);
  "Fixed it but I waited all day" (two 3-star Google reviews,
  2026-09-03 and 2026-10-30).
- Gaps: no Arabic review phrases yet. Not known: Arabic wording; Mariam,
  dispatcher, sends Al Ain Arabic reviews to check the Arabic ad.

## Assets

### dal_c0412_rsa_en_v1
- Asset id: `dal_c0412_rsa_en_v1`; text ads have no ratio field.
- Placement: Google responsive search ad in `kw-phrase_search_en_auh`;
  headlines 30 characters at most, descriptions 90, minimum 3 and 2
  [S11]; counts shown below; no pinning, so the platform can test
  combinations.
- Language: en.
- Headline: 12 headlines, counts in brackets:
  1. AC Repair Abu Dhabi (19)
  2. Technician Calls You First (26)
  3. Arrival Window: 2 Hours (23)
  4. Book on WhatsApp in a Minute (28)
  5. Warm Air From Your Vents? (25)
  6. Price Agreed Before Work (24)
  7. 4.6 Stars, 540 Reviews (22)
  8. Typical Job: AED 290 (20)
  9. 60 Technicians, Two Cities (26)
  10. Annual Care Contracts (21)
  11. Shoe Covers on Every Visit (26)
  12. Ask About Same-Day Slots (24)
- Body: 4 descriptions, counts in brackets:
  1. A technician phones before every visit and arrives in a 2-hour
     window. Book on WhatsApp. (88)
  2. Quote agreed before work starts. Villas and flats across Abu Dhabi
     and Al Ain. (78)
  3. Rated 4.6 from 540 Google reviews in Abu Dhabi. Message us to
     check today's slots. (82)
  4. Annual contracts include scheduled servicing. Ask for the contract
     price on WhatsApp. (85)
- Arabic register, digits and route: Not applicable: English.
- Call to action: Book on WhatsApp; the final URL is the WhatsApp-first
  quote page.
- Form text: Not applicable: a search ad has no form.
- Title and description: Not applicable: not a video or an article.
- Variant: `dal_c0412`; control.

### dal_c0412_rsa_ar_v1
- Asset id: `dal_c0412_rsa_ar_v1`, the Arabic of the same concept.
- Placement: Google responsive search ad in `kw-phrase_search_ar_auh`;
  limits as for the English ad; the rule for counting Arabic is read in
  `platform-specs` and checked in the ad preview; no pinning.
- Language: ar.
- Headline: 6 headlines, counts in brackets, with an English gloss:
  1. صيانة تكييف في أبوظبي (21), "AC maintenance in Abu Dhabi"
  2. فني يتصل بك قبل الوصول (22), "The technician calls before arriving"
  3. موعد وصول خلال ساعتين (21), "Arrival slot within two hours"
  4. احجز خلال دقيقة عبر واتساب (26), "Book within a minute on WhatsApp"
  5. السعر يُتفق عليه قبل العمل (26), "Price agreed before the work"
  6. تقييم 4.6 من 540 مراجعة (23), "Rating 4.6 from 540 reviews"
- Body: 2 descriptions, counts in brackets, with an English gloss:
  1. يتصل بك الفني قبل الزيارة ويصل خلال ساعتين. احجز عبر واتساب في دقيقة
     واحدة. (75) "The technician calls you before the visit and arrives
     within two hours. Book on WhatsApp in one minute."
  2. نتفق على السعر قبل بدء العمل. نخدم الفلل والشقق في أبوظبي والعين.
     (65) "We agree the price before work begins. We serve villas and
     flats in Abu Dhabi and Al Ain."
- Arabic register, digits and route: MSA; Western digits; original.
- Call to action: احجز عبر واتساب, "Book on WhatsApp"; final URL as the
  English ad.
- Form text: Not applicable: a search ad has no form.
- Title and description: Not applicable: not a video or an article.
- Variant: `dal_c0412`; control, as the English ad.

## Attention case

One block per asset, with the same asset id.

- `dal_c0412_rsa_en_v1`
  - Hook, in full: "Warm Air From Your Vents?"
  - Who stops, and why: Abu Dhabi residents whose AC stopped cooling, on a phone
    in the afternoon heat. It opens a question: can it be fixed today, and by
    whom?
  - Why they stay: the next lines say the technician calls first, with a 2-hour
    window. They take away: book on WhatsApp in a minute, with the price agreed
    before work.
  - Share: none: a search ad is seen alone at the moment of need.
  - Save: none: an ad is not kept; the WhatsApp booking is the action.
  - Comment: none: search ads take no comments.
  - Idea from: seven reviews mention a call before arrival; waiting all day is
    the complaint (this deliverable, voice of customer). Competitors post
    superlatives such as the best repair, and discount lines. This is not a
    superlative or a discount
  - Pattern: Question the viewer asks themselves (hooks.md). Brand asset: the
    call-first promise and the 2-hour window, in Daleel's words
- `dal_c0412_rsa_ar_v1`
  - Hook, in full: "هل يخرج هواء دافئ من المكيف؟ (Is warm air coming from the
    AC?)"
  - Who stops, and why: Arabic-reading residents of Abu Dhabi and Al Ain whose
    AC stopped cooling. It opens a question: can it be fixed today, and by whom?
  - Why they stay: the next lines say the technician calls first, with a 2-hour
    window. They take away: book on WhatsApp in a minute, with the price agreed
    before work.
  - Share: none: a search ad is seen alone at the moment of need.
  - Save: none: an ad is not kept; the WhatsApp booking is the action.
  - Comment: none: search ads take no comments.
  - Idea from: seven reviews mention a call before arrival; waiting all day is
    the complaint (this deliverable, voice of customer). Competitors post
    superlatives such as the best repair, and discount lines. This is not a
    superlative or a discount
  - Pattern: Question the viewer asks themselves (hooks.md). Brand asset: the
    call-first promise and the 2-hour window, written for Arabic readers

## Claims log
| Claim | Type | Proof held | Status | Approver |
| --- | --- | --- | --- | --- |
| Same-day slots question | offer | none | supported | Mariam, dispatcher |
| Call first | fact | Not known: Open items | needs document | Khalid, owner |
| Window | fact | Not known: Open items | needs document | Mariam, dispatcher |
| Typical job AED 290 | number | invoices | supported | Khalid, owner |
| 4.6 stars, 540 reviews | number | profile | supported | Khalid, owner |
| Price agreed first | fact | quote form | supported | Khalid, owner |
| 60 technicians | number | HR headcount | supported | Khalid, owner |
| Shoe covers | fact | Not known: Open items | needs document | Khalid, owner |

### Claim checks
- Same-day slots question: a question, not a promise; no slot asserted;
  2026-12-06; confirmed; use.
- Call first: none held; dispatcher not yet asked; 2026-12-06; uncertain; ask
  for approval.
- Window: none held; dispatcher not yet asked; 2026-12-06; uncertain; ask for
  approval.
- Typical job AED 290: invoice export, mean of the last quarter; 2026-12-06;
  confirmed; use.
- 4.6 stars, 540 reviews: profile page read today, Abu Dhabi; 2026-12-06;
  confirmed; use; qualifier: as of 2026-12-06.
- Price agreed first: quote form, step 3, shown to the customer; 2026-12-06;
  confirmed; use.
- 60 technicians: HR headcount sheet, current month; 2026-12-06; confirmed;
  use.
- Shoe covers: none held; owner has not confirmed practice; 2026-12-06;
  uncertain; ask for approval.

## Policy and compliance
- Platform rules: no personal-attribute wording; the problem line
  speaks about the AC, not the reader [S12]. No gimmicky repetition or
  symbols, one question mark in the set [S7]. No superlative and no
  competitor comparison. The 4.6 figure is re-read on the day the ad
  loads.
- Sector rules: Not applicable: AC repair has no sector advertising
  rule; consumer price wording follows the compliance pack.
- Client must hold: Not applicable: nothing is needed from a regulator
  for this service.

## Test plan
- Hypothesis: if the ad leads with proof (rating, price agreed first)
  instead of mechanism (call first, window), booked jobs per AED rise,
  because reviews cite the waiting worry less than trust.
- Metric and source: booked jobs per AED, from the measurement pack;
  one variable, the opening angle; same keywords, budget and hours.
  The `ppc-specialist` reads asset ratings as hints only.

## Self-check
- Pre-handoff checklist: passed except the native Arabic review and the
  three claims marked needs document. Do not load until they
  arrive.

## Open items
| Item | Owner | Due |
|---|---|---|
| Native Arabic review of the six headlines | `account-manager` | - |
| Confirm call-first, window, shoe covers | Khalid, owner | 2026-12-13 |
| Supply the 8-week same-day slot log | Mariam, dispatcher | 2026-12-13 |
| Choose the challenger test | `creative-director` | - |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `ppc-specialist` | Prepare the ads with the names and UTM values | - |
| `creative-director` | Sign off or return | - |
