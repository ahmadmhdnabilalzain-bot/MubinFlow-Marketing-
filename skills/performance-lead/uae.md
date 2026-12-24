# The UAE angle for the Performance Lead

Verified: 2026-12-14 (read today: [S18221], [S18223], [S18216], [S18229],
[S18230], [S18231]; the 5 per cent VAT line re-read in the guidance PDF [S19];
the regulator's name is
settled by the compliance pack). General facts on people, calendar and language
are in the [UAE market pack](../uae-market/SKILL.md); platform ad rules
are in the [compliance pack](../compliance/SKILL.md). This file holds
the consequences for judging, allocating and deciding.

## Leads arrive by WhatsApp and phone: count them

Many UAE buyers message on WhatsApp or call rather than fill a form.
A platform that counts only forms under-reports and starves the
bidder of the real signal.

1. Count four enquiry types for every client: calls (tracking
   number, with a minimum length), WhatsApp clicks, forms and
   walk-ins or direct messages.
2. For ads that click to WhatsApp, Meta provides a click identifier;
   store it with the conversation and send outcomes back through the
   Conversions API for messaging [S18221].
3. Deduplicate by phone number: one person may call, message and fill
   a form. Meta does not help deduplicate messaging events, and says to
   deduplicate before sending [S18221].
4. Report cost per qualified lead across all four channels together
   ([lead quality loop](playbooks/lead-quality-loop.md)).
5. Sector rules and data-protection law limit what customer data may
   be sent to platforms; confirm consent with the compliance pack.

## Lead spam and junk

Form-fill and call spam is common on service and finance terms
[judgment]: competitors, job seekers and bots. Controls: qualifying questions,
reCAPTCHA and phone verification [S18223]; invalid click monitoring and
credits [S18216]; marking spam in the lead log and excluding it from
uploads. Watch the spam rate weekly; above 10 per cent is a
tracking and targeting problem, not a creative one [judgment].

## Campaign structure across languages

- Arabic and English audiences search differently; build separate
  campaigns when keywords, offers or landing pages differ, so budget
  and learning do not mix.
- Urdu, Hindi and other languages matter for home services and
  retail (Daleel): where the order names them, test as small separate
  lines, judged on booked jobs.
- Allocate by language on marginal return, not by population share.
- Arabic copy is written natively and checked by automated means
  (the Arabic gate, 4me, and back-translation); parity of the landing page
  matters
  more than translated ads.
- Count code-switching: a customer may search in English and write to
  WhatsApp in Arabic; keep the lead source, not the language, as the
  key.

## Cost swings around Ramadan and the big sales

Ramadan 2027 is forecast to start about Mon 8 February and Eid
al-Fitr on Tue 9 or Wed 10 March, estimates until announced [S18231]; the Eid
al-Fitr holiday is
expected from Wed 10 to Fri 12 March
(the UAE market pack's moving calendar holds them); the Dubai
Shopping Festival runs 4 December 2026 to 17 January 2027 [S18230].
White Friday and year-end sales spike auction cost. Use
[seasonality](frameworks/seasonality-auction.md) and the
[peak-season plan](playbooks/peak-season-plan.md): adjust targets by
a seasonal index, shift hours to the evening in Ramadan, never raise
the target above allowable CPA.

## Cash on delivery distorts reported return

Platforms record an order when it is placed. A cash-on-delivery order
that is refused at the door still counts as revenue in the platform.
Rimal Roastery has 28 per cent cash-on-delivery orders with high
returns, so:

- reconcile weekly against delivered orders, not placed orders;
- compute contribution after refusal cost
  ([unit economics](frameworks/unit-economics.md));
- report return on delivered revenue to the client and note the gap;
- consider incentives for prepaid payment and WhatsApp confirmation
  before dispatch, which also lowers refusals;
- when an optimisation signal is uploaded, upload delivered orders
  only.

## Currency, VAT and time zone in every platform

- Set every account to AED. A currency mismatch changes budget and
  value reports.
- Check whether the client's prices include VAT: UAE standard rate is
  5 per cent [S19]. State the basis in every `budget-allocation`.
- The UAE is on Gulf Standard Time, UTC+4, with no daylight saving
  [S18229]. Set the account time zone to it and check that analytics,
  the CRM and call tracking agree; a mismatch moves conversions
  across the day boundary and breaks daily pacing.
- If an ad account was created with the wrong currency or time zone
  and the platform will not let you change it, do not guess. Open a
  new account only when spend is small; otherwise: (1) record the
  account's currency and offset in the plan; (2) convert every report
  at one dated rate (the rate on the first day of the month, written
  in the report) and keep the rate in the change log; (3) shift daily
  figures by the stated hour offset before comparing with the store
  or CRM; (4) reconcile weekly on whole weeks, which hide most of the
  day-boundary error; (5) never tune daily pacing on the shifted
  hours.
- Week boundaries: the working week and weekend days differ across
  clients; use Monday to Sunday for reporting and note it.

## Creators, consent and price claims

Creators are advice only until talent signs up; we do not sell them.

- Anyone advertising on social media in the UAE, paid or unpaid, needs an
  Advertiser Permit from the National Media Authority (formerly the Media
  Council), unless promoting their own business on a personal account. NMA
  pages, read 11 Dec 2026 (`docs/research/local-reads.md`, section 1). No
  permit enforcement date was found on an official page; the authority's
  launch notice gave three months from 30 July 2025 [S45]; a law firm calls it
  a requirement now [S46]. Before a paid post, ask for the permit number and
  log it with the advertising label; the duty to disclose is Article 33(6) and
  33(7) of the Executive Regulation (Arabic text prevails). No fixed label
  wording was found.
- Direct marketing to a list rests on recorded consent [S48]; give a way to
  opt out [judgment]; the DIFC and ADGM have their own regimes.
- A discount, prize or "was" price must be real; advertising a false one is
  misleading under the consumer protection law [S47]. Rules for offer wording
  are in the compliance pack.

## Choosing

- Calls and WhatsApp carry the sales: count them before judging any
  platform number.
- A client with two languages: separate campaigns only when keywords,
  offers or pages differ.
- A peak date not yet announced: plan on the range and mark it an
  estimate until the announcement.
- Cash on delivery above a fifth of orders: report delivered revenue.
- A wrong currency or time zone that cannot change: the dated-rate
  method above, not a guess.

## Reading the breakdowns for the UAE

Read results by emirate (Dubai, Abu Dhabi, Sharjah and the northern
emirates behave differently on cost and conversion), by hour in UAE
time, and by language. Treat a Saturday-Sunday weekend as its own
pattern; Friday is a short working day for many firms. Ramadan moves
the busy hours to the evening
([peak-season plan](playbooks/peak-season-plan.md)).
Do this monthly, per the weekly review's breakdown step.

## Buying behaviour that changes decisions

- Evening and late-night activity is high, especially in Ramadan
  [judgment]; schedule WhatsApp staff accordingly.
- Reviews and the map listing carry weight for local services;
  ratings differences between cities (Daleel's Abu Dhabi against Al
  Ain) explain conversion gaps before ad changes do.
- Referrals dominate in professional services (Tharwa); do not
  attribute them to ads and do not forget them in the goal.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
