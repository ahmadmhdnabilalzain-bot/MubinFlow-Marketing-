# UAE specifics for the web developer

Scope: the agency serves the UAE only. A task about another country
is outside the agency's scope; say so in one line and pass it to the
account manager.

Verified: 2026-12-06

What changes in this role in the UAE. General market facts live in the
[uae-market](../uae-market/SKILL.md) pack; law and ad policy in
[compliance](../compliance/SKILL.md).

## Time, booking and other countries

- All times are UAE time (Asia/Dubai, UTC+4, no daylight saving) [judgment]
  Show no other country's time zone, offset or "your local time" in a
  slot, booking or schedule. Slots are generated and stored in UAE time.
- Slots across midnight: a slot belongs to the UAE day it starts in. A
  23:30 start of 60 minutes ends 00:30 the next UAE day; show "ends
  00:30, next day". Check overlaps on instants, not date strings. Test
  a 23:00, 23:30 and 00:00 start.
- Another country's customers, prices, tax, holidays or dialect: decline
  that part in one line, pass it to the account manager, and give no
  foreign offset or figure ([UAE scope](../uae-market/scope.md)). The
  UAE part is delivered in full.

## Language and direction

- Most clients need English and Arabic; Hindi and Urdu appear on
  service trades (Daleel Home Care customers). Arabic is a separate URL
  and a separate test pass: [bilingual RTL](playbooks/bilingual-rtl-pages.md).
- Use `lang="ar" dir="rtl"`. `lang` does not set direction. [S13]
- Logical CSS properties from the first line. [S49]
- Mirror directional icons only. [S48]
- The UAE government's own design system says Arabic and English
  versions must be equally accessible. [S12]

## Phones and addresses

- Mobile numbers are `05Z` plus seven digits nationally; `0` is the
  escape digit in the national plan. Mobile prefixes listed by TDRA:
  050, 052, 054, 055, 056, 058. [S107][S108] The country code is +971 and
  callers from abroad omit the leading zero. [S109]
- Validate liberally: accept `05x`, `+9715x`, `009715x`, strip spaces;
  store `+9715xxxxxxxx`. Do not hard-reject prefixes 053 or 057 (not
  confirmed either way) [unverified]; reject only on length.
- Landlines: area prefixes 02, 03, 04, 06, 07, 09; toll-free 800. [S107]
- Address forms: do not require a postcode. Ask for emirate (a
  dropdown of the seven), area or community, street or building, and
  unit or villa number, plus a delivery note and a map pin or
  landmark. [S110] Dubai Municipality's own pages
  describe Makani as a 10-digit code for a building entrance, shown on a
  plate at the entrance, with a lookup site and app; its own head-office
  contact page prints a P.O. box as well as a Makani number, so ask for
  both fields as optional. [S14803] That most UAE addresses work without
  postcodes was not confirmed on an official page; confirm with the
  courier's own form. [unverified]
- Capture an alternative phone: delivery drivers call.

## Money and tax

- Show prices in AED. The standard VAT rate is 5% [S104]; the mandatory
  registration threshold is AED 375,000 of taxable supplies in 12
  months and the voluntary one AED 187,500. [S103]
- Price tax treatment: the compliance pack (its consumer-protection
  file) reads Law 15 of 2020 as not setting VAT-inclusive or exclusive
  display. Advise consumer prices that show the final payable amount,
  as agency practice, and "excl. VAT" for business buyers; the client's
  accountant confirms invoice contents. [judgment] See
  [compliance](../compliance/SKILL.md) and
  [UAE commerce](frameworks/gulf-commerce.md) settings.
- The consumer protection law is Federal Law 15 of 2020 with executive
  regulation Cabinet Decision 66 of 2023, which the Ministry of Economy
  lists, along with later amendments. [S106] Whether and how a shop must
  show seller details was not confirmed; ask the compliance owner via
  the account-manager. [unverified]

## Domains

- `.ae` second level is open without proof; `co.ae` needs a UAE trade
  licence, free-zone licence or UAE trade mark and a name linked to the
  business; `net.ae` is for IT service providers. [S98] Registration is
  through an accredited registrar (TDRA lists 28) for 1 to 5 years; a
  reseller sits behind a registrar. [S99][S100][S101]
- Policy version found dated 2010; check TDRA for a newer one before
  advising on eligibility. [S98]
- `.com` or `.ae`? A `.ae` signals local presence; do not move an
  existing ranking domain without the seo-specialist's plan.
- Arabic internationalised domain `.امارات` also exists. [S100]

## Hosting and speed for UAE visitors

- Public-cloud regions near the UAE, read 2026-12-14: AWS Middle East
  (UAE) `me-central-1`, three availability zones, opt-in (the region
  must be enabled in the account first); Azure UAE North in Dubai and
  UAE Central in Abu Dhabi, where Microsoft says some regions are
  restricted to specific customer scenarios and need an access
  request [unverified: which of the two is restricted]. [S16118]
  Google Cloud's locations page names no UAE region. [S121][S16118]
- Cloudflare lists Dubai among 19 Middle East cities, so a CDN can
  serve from in country; Shopify's own CDN is also backed by
  Cloudflare. [S122][S16104] Test time to first byte from a UAE mobile
  network, not just from a lab in Europe. [S3]
- Plan limits of UAE web hosts (shared hosting storage, inodes, mail
  caps): the pack names no host plan, so none is stated. Read the
  client's plan page the same day before promising a size or a
  feature. [judgment]
- Cloudflare plan limits that bind a UAE site, read 2026-12-14: cache
  rules 10 Free, 25 Pro; page rules 3 Free, 20 Pro; a cacheable file
  up to 512 MB; Images Free 5,000 unique transformations a month.
  Detail in [edge caching](library/j10/edge-caching.md).
  [S16113][S16115][S16117]
- Do not claim a data-residency position for a client; what the PDPL
  requires for cross-border transfer was not stated on the page read.
  [S105] Ask counsel.
- Telecom peering means a host in Europe can feel slow on UAE mobile
  networks; measure before choosing. [judgment]

## Payments and delivery

Checkout in one line: cards and Apple Pay, pay later (Tabby, Tamara),
cash on delivery with confirmation and a cap, VAT-inclusive AED prices.
On Arabic pages keep Western digits for prices and phones unless the
client's brand says otherwise; see
[bilingual RTL](playbooks/bilingual-rtl-pages.md) for the numeral rule.

See [UAE commerce](frameworks/gulf-commerce.md): cards, Apple Pay,
pay later (Tabby, Tamara), cash on delivery, couriers.

## Calendar effects on release timing

- Ramadan shifts traffic to evenings and late night; time releases for
  the morning after the iftar peak. Dates come from the uae-market
  pack's calendar files and are forecasts, not fixed. [judgment]
- Freeze non-security changes for stores in the week before Eid,
  White Friday and December gifting; see Rimal Roastery's pattern.
- Friday is the half working day in many UAE businesses; do not leave a
  release unattended into the weekend; weekend alerts need a named
  person.

## Privacy and consent

The PDPL, Federal Decree-Law 45 of 2021, requires consent for
processing personal data with listed exceptions and gives owners
rights to correct and to restrict processing. [S105] Executive
regulations and cookie provisions were not confirmed. Build the consent
gate in [consent](frameworks/consent-and-data-layer.md) and let the
compliance owner set the wording (the cookies-and-tracking and
data-protection files of the [compliance](../compliance/SKILL.md)
pack).

## Accessibility

TDRA issued the National Digital Accessibility Policy on 18 March 2024.
[S47] The UAE Design System states WCAG 2.1 AA is the minimum for public
services, and that 2.2 AA also meets it. [S12] Build to 2.2 AA:
[accessibility](frameworks/accessibility-aa.md).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Design, research and trust in the UAE (added 2026-12-10)

- Arabic type: pick a family with real Arabic glyphs and test weight
  and line height (1.7 to 1.9) against the Latin; mixed numbers and
  brand names need `dir` care. See
  [brand and art direction](frameworks/brand-and-art-direction.md).
- Digits and currency: one numeral set per page; AED shown plainly.
- Cookie banners and data capture: the federal personal data law
  requires consent for processing unless an exception applies. [S208]
  Equal accept and reject is the agency's design default; whether a
  rule requires it is a question for Legal. Arabic and English text; see
  [consent and trust design](frameworks/consent-and-trust-design.md)
  and the [compliance](../compliance/SKILL.md) pack.
- Accessibility: build to WCAG 2.2 AA; UAE policy and design system
  [S47][S12] set the direction. See
  [accessible design](frameworks/accessible-design.md).
- Research: moderate in the visitor's language; test on mid-range
  Android and iPhone; WhatsApp is an expected contact route; test
  people imagery with the real audience.
- Calendar: plan content freezes and launches around Ramadan, Eid and
  the summer peak; approvals slow down in those weeks. [judgment]
  See [scope and estimate](playbooks/scope-and-estimate.md).

## Choosing

- **Address form**: emirate dropdown, area, street or building, unit,
  optional Makani and P.O. box, a delivery note and a second phone; no
  required postcode. Does not fit a courier whose own form demands a
  field; follow the courier.
- **Phone validation**: liberal on format, strict only on length.
- **Time**: one zone, Asia/Dubai, for every slot; never a foreign
  offset.
- **Another country**: decline that part in one line and pass it to the
  account-manager.
- **Trap**: slots that cross midnight, checked on date strings rather
  than instants.

## Legal pages

The standard privacy, terms and cookies pages the agency supplies are in
[library/legal/index.md](library/legal/index.md): a starting text the
client reviews, not legal advice, no claim of compliance.
