# Copy deliverable (`copy-deliverable`)

- Client: Daleel Home Care (fictional)
- Version: v2, 2026-12-06
- Author: `copywriter`
- Status: in review
- Built from: `creative-brief` v1, `creative-direction` v1; also useful:
  `paid-media-plan` v1, `keyword-map` v2, `landing-page-spec` v1
- Reviews: `ppc-specialist`: agree, 2026-12-06
- Sign-off: `creative-director`, Not known: date, after review
- Client approval: Not known: Khalid (owner), requested with this deliverable
- Release: Not known: a person releases after sign-off, at level 1


Verified: 2026-12-06

A finished `copy-deliverable` extract for a fictional client: a Google
responsive search ad in English and Arabic for the Abu Dhabi AC repair
ad group. Limits below are the ones stated on the platform help page
and must be re-read in `platform-specs` before loading [S11].

## Brief

- **Deliverable**: daleel-ac-repair-rsa-v2, 2026-12-06.
- **Job**: paid ad copy, variant matrix (search).
- **Inputs**: `creative-brief` (AC repair, Abu Dhabi, booked jobs at no
  more than AED 45 each), `keyword-map` row "ac repair abu dhabi"
  (intent: do, urgent), `landing-page-spec` v1 (quote page, WhatsApp
  button first).
- **Reader**: a villa or flat resident whose AC stopped cooling,
  searching on a phone in the afternoon heat.
- **Stage**: solution to product aware (they search a service and a
  city). Evidence: query contains a service and a place.
- **Single action**: send the WhatsApp booking message. Only 46 per
  cent of leads become booked jobs, so the ad must pull people who
  can be booked: area and window are named in the copy.
- **Language**: English ad group and Arabic ad group, each its own ad.
- **Tracking**: campaign `dal_auh_sal_goog_ac-repair_always`; ad groups
  `kw-phrase_search_en_auh` and `kw-phrase_search_ar_auh`; names follow
  the measurement pack's naming convention, and the final URL carries
  `utm_source=google`, `utm_medium=cpc` and the campaign name.

## Voice of customer

- "He called before coming and wore shoe covers" (Google review, 7
  reviews mention a call before arrival).
- "Fixed it but I waited all day" (two 3-star reviews: the worry is the
  waiting window).
- Gap: no Arabic review phrases yet; the Arabic ad was written from
  the English themes and should be checked against Al Ain Arabic
  reviews when Mariam sends them.

## Assets

### Asset register
- Asset id: `dal_c0412_rsa_en_v1` (control, English) and
  `dal_c0412_rsa_ar_v1` (the same concept in Arabic); the challenger is
  `dal_c0413_rsa_en_v1` with its Arabic twin. Text ads have no ratio.
- Placement: Google responsive search ad, ad group
  `kw-phrase_search_en_auh` (Arabic: `kw-phrase_search_ar_auh`).
- Language: en and ar, one ad each.
- Headline: 12 English and 6 Arabic headlines, listed below with counts.
- Body: 4 English and 2 Arabic descriptions, listed below.
- Call to action: Book on WhatsApp; final URL is the WhatsApp-first
  quote page.
- Form text: Not applicable: a search ad has no form.
- Title and description: Not applicable: not a video.
- Variant: control leads with mechanism, challenger with proof.

### Copy: English, control and challengers

Fields: 12 headlines (30 characters each at most) and 4 descriptions
(90 at most); the platform minimums are 3 headlines and 2
descriptions [S11]. Each asset stands alone and works with any other.
Shared words are limited to the keyword and the place name; each asset
carries a different message.

Headlines:

1. AC Repair Abu Dhabi (19) keyword
2. Technician Calls You First (26) mechanism
3. Arrival Window: 2 Hours (23) mechanism
4. Book on WhatsApp in a Minute (28) action
5. Warm Air From Your Vents? (25) problem
6. Price Agreed Before Work (24) risk reducer
7. 4.6 Stars, 540 Reviews (22) proof
8. Typical Job: AED 290 (20) price anchor
9. 60 Technicians, Two Cities (26) scale
10. Annual Care Contracts (21) retention offer
11. Shoe Covers on Every Visit (26) review detail
12. Ask About Same-Day Slots (24) speed, conditional

Descriptions:

1. A technician phones before every visit and arrives in a 2-hour
   window. Book on WhatsApp. (88)
2. Quote agreed before work starts. Villas and flats across Abu Dhabi
   and Al Ain. (78)
3. Rated 4.6 from 540 Google reviews in Abu Dhabi. Message us to check
   today's slots. (82)
4. Annual contracts include scheduled servicing. Ask for the contract
   price on WhatsApp. (85)

Pinning: none. Headline 1 carries the keyword and the rest are safe in
any position, so the platform can test combinations, which its
guidance prefers over heavy pinning [S11].

The control set leads with mechanism (2, 3, 4); the challenger set leads
with proof (7, 6, 11).

### Copy: Arabic

Written in Arabic from the brief and review themes, not translated from
the English headlines. Address: masculine singular imperative ("احجز")
for Daleel, chosen once for the household audience, which is mixed; no
gendered wording about the reader.

Headlines:

1. صيانة تكييف في أبوظبي (21), "AC maintenance in Abu Dhabi"
2. فني يتصل بك قبل الوصول (22), "A technician calls you before arriving"
3. موعد وصول خلال ساعتين (21), "Arrival slot within two hours"
4. احجز خلال دقيقة عبر واتساب (26), "Book within a minute on WhatsApp"
5. السعر يُتفق عليه قبل العمل (26), "Price agreed before the work"
6. تقييم 4.6 من 540 مراجعة (23), "Rating 4.6 from 540 reviews"

Descriptions:

1. يتصل بك الفني قبل الزيارة ويصل خلال ساعتين. احجز عبر واتساب في دقيقة
   واحدة. (75) "The technician calls you before the visit and arrives within
   two hours. Book on WhatsApp in one minute."
2. نتفق على السعر قبل بدء العمل. نخدم الفلل والشقق في أبوظبي والعين.
   (65) "We agree the price before work begins. We serve villas and
   flats in Abu Dhabi and Al Ain."

Register: light MSA with Gulf word choice, since the audience is mixed
and the ad is functional. Digits: Western, matching the site. Route
label: original Arabic, all fields. Arabic needs a native reviewer
before it loads.

## Claims log

- "Ask About Same-Day Slots": conditional, so it promises only that the
  question is welcome; description 3 says "check today's slots". Any
  stronger same-day claim needs Mariam's slot log for the last 8
  weeks. Status: supported as worded.
- "Technician calls you first" and "2-hour window": client operations
  promise; Khalid to confirm it is a standing process, not occasional.
  Status: needs client document.
- "Typical Job: AED 290": the average job value from the client brief;
  an average is not a "from" price, so the word "typical" is used and
  the price page must show a range. Status: supported by invoices,
  date to be added.
- "4.6 Stars, 540 Reviews": Google Business Profile, Abu Dhabi; the
  client must re-read the live figure on the day the ad loads.
- "Price Agreed Before Work": the quote form already supplies a price;
  confirm no extra charges after arrival.
- "60 Technicians": HR headcount, Khalid; "Two Cities" is Abu Dhabi and
  Al Ain.
- "Shoe Covers on Every Visit": operations confirm it is standard, not
  occasional (it appears in 7 reviews).
- No superlatives ("best", "No.1"), no competitor comparison.

## Policy and compliance

- No personal-attribute wording; the problem line speaks about the AC,
  not the reader [S12].
- Editorial: no gimmicky repetition or symbols [S7]; one question mark
  in the set.
- The Arabic ad group must be checked against the same limits and the
  platform's counting rules.

## Test plan
- Hypothesis: if the ad leads with proof (rating, price agreed first)
  instead of mechanism (call first, window), booked jobs per AED rise
  because reviews cite the waiting worry less than trust.
- Metric and source: booked jobs per AED, from the measurement pack;
  one variable, the opening angle; same keywords, budget and hours.
- The PPC Specialist reads asset ratings as hints only.

## Self-check

Pre-handoff checklist passed except: Arabic native review pending;
claims 1 and 2 await client documents. Do not load until they arrive.
Open questions for the Creative Director: (1) approve the proof-led
challenger as the test; (2) confirm the register for Arabic.

## Open items
| Item | Owner | Due |
|---|---|---|
| Native Arabic review | Acct Mgr | pre-load |
| Confirm call-first, 2-hour window | Khalid | pre-load |
| Same-day slot log, 8 weeks | Mariam | pre-load |
| Pick test lead: proof or mechanism | `creative-director` | sign-off |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `ppc-specialist` | Prepare matrix; paths ac-repair, abu-dhabi | on sign-off |
| `cro-specialist` | Page first screen: window, WhatsApp | pre-load |
