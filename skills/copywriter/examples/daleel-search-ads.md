# Example: search ads, Daleel Home Care (fictional)

Verified: 2026-12-06

A finished `copy-deliverable` extract for a fictional client: a Google
responsive search ad in English and Arabic for the Abu Dhabi AC repair
ad group. Limits below are the ones stated on the platform help page
and must be re-read in `platform-specs` before loading [S11].

## Header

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

## Voice-of-customer evidence

- "He called before coming and wore shoe covers" (Google review, 7
  reviews mention a call before arrival).
- "Fixed it but I waited all day" (two 3-star reviews: the worry is the
  waiting window).
- Gap: no Arabic review phrases yet; the Arabic ad was written from
  the English themes and should be checked against Al Ain Arabic
  reviews when Mariam sends them.

## Copy: English, control and challengers

Fields: 12 headlines, 3 descriptions. Each stands alone and works with
any other. Counts against 30 and 90 characters.

Headlines:

1. AC Repair Abu Dhabi (19) keyword
2. Same-Day AC Technician (22) speed
3. Technician Calls Before Visit (29) mechanism
4. 2-Hour Arrival Window (21) mechanism
5. Book in 60 Seconds on WhatsApp (30) action
6. AC Not Cooling? We Come Today (29) problem
7. Typical AC Job: AED 290 (23) price anchor
8. Fixed Price Quoted Before Work (30) risk reducer
9. Rated 4.6 by 540 Reviewers (26) proof
10. Abu Dhabi & Al Ain Technicians (30) location
11. Annual AC Care Contracts (24) retention offer
12. Clean Shoe-Covered Visits (25) review detail

Descriptions:

1. Technician calls first, arrives in a 2-hour window. Book on WhatsApp
   in 60 seconds. (83)
2. Price agreed before we start. 60 technicians across Abu Dhabi and
   Al Ain. (73)
3. Rated 4.6 from 540 Google reviews in Abu Dhabi. Same-day slots most
   days. (73)

Pinning: none. Headline 1 carries the keyword; headlines 2 to 12 are
safe in any position, so leaving the set unpinned lets the platform
test combinations, which its guidance prefers over heavy pinning [S11].

Test plan: variable is the opening angle. Control set leads with speed
(2, 4, 6); challenger set leads with proof (9, 8, 3). Same keywords,
budget and hours. The PPC Specialist reads asset ratings as hints, and
the decision metric is booked jobs per AED, per the `measurement`
pack.

## Copy: Arabic

Written in Arabic from the brief and review themes, not translated from
the English headlines.

Headlines:

1. فني تكييف في أبوظبي اليوم (25), "AC technician in Abu Dhabi today"
2. يتصل بك الفني قبل الوصول (24), "The technician calls you before arriving"
3. موعد وصول خلال ساعتين (21), "Arrival slot within two hours"
4. احجز خلال دقيقة عبر واتساب (26), "Book within a minute on WhatsApp"
5. السعر يُتفق عليه قبل العمل (26), "Price agreed before the work"
6. تقييم 4.6 من 540 مراجعة (23), "Rating 4.6 from 540 reviews"

Descriptions:

1. فني يتصل بك أولاً ويصل خلال ساعتين. احجز عبر واتساب في دقيقة واحدة.
   (67) "A technician calls you first and arrives within two hours. Book
   on WhatsApp in one minute."

Register: light MSA with Gulf word choice, since the audience is mixed
and the ad is functional. Address: masculine singular imperative
("احجز") as the conventional default for a mixed audience
[unverified]; no gendered adjectives about the reader. Digits: Western,
matching the site. Route label: original Arabic, all fields.

## Claims log

- "Same-Day AC Technician": need dispatcher confirmation that same-day
  slots exist most days; status needs client document (Mariam: slot
  log for the last 8 weeks).
- "Technician calls before visit" and "2-hour arrival window": client
  operations promise; Khalid to confirm it is a standing process, not
  occasional. Status: needs client document.
- "Typical AC Job: AED 290": the average job value from the client
  brief; an average is not a "from" price, so the word "typical" is used
  and the price page must show a range. Status: supported by invoices,
  date to be added.
- "Rated 4.6 by 540 Reviewers": Google Business Profile, Abu Dhabi; the
  client must re-read the live figure on the day the ad loads.
- "Fixed Price Quoted Before Work": the quote form already supplies a
  price; confirm no extra charges after arrival.
- "60 technicians": HR headcount, Khalid.
- No superlatives used ("best", "No.1"), no competitor comparison.

## Policy and compliance notes

- No personal-attribute wording; the problem line speaks about the AC,
  not the reader [S12].
- Editorial: no repeated phrases across assets, no gimmicky symbols
  [S7]; "&" is used once and "?" once.
- The Arabic ad group must be checked against the same limits and the
  platform's counting rules.

## Self-check result

Pre-handoff checklist passed except: Arabic native review pending;
claims 1 and 2 await client documents. Do not load until they arrive.
Open questions for the Creative Director: (1) approve the proof-led
challenger as the test; (2) confirm the register for Arabic.

## Hand-off notes

- PPC Specialist: keyword in headline 1; paths "ac-repair" and
  "abu-dhabi"; final URL must open on the WhatsApp-first quote page and
  repeat the line "Technician calls first".
- Landing page: first screen must show the 2-hour window and the
  WhatsApp button, or the ad over-promises.
