# UAE specifics for the Marketing Analyst

Verified: 2026-12-06. Broader market, culture and calendar facts are in
[uae-market](../uae-market/SKILL.md); consent and advertising rules in
[compliance](../compliance/SKILL.md).

## Currency and time
- Report in AED. The dirham is pegged to the US dollar at 3.6725
  [S201] (Central Bank of the UAE, updated 10 Dec 2026); convert
  dollar-billed ad spend at that rate and say so.
  Check whether each platform bills in AED or USD and whether the
  figure shown includes VAT (5% in the UAE [S200]); state "ex VAT" or
  "inc VAT" beside spend `[judgment]`.
- Gulf Standard Time is UTC+4 all year with no daylight saving [S47].
  Set every ad account, analytics property, store and CRM to
  Asia/Dubai, and write "GST" on pull times. A US-time account puts
  late-evening orders on the next day.

## The calendar that distorts comparisons
- Ramadan and Eid dates come from the
  [uae-market](../uae-market/SKILL.md) pack (moving calendar and 2027
  planner), as forecasts until announced. They move about 10 to 11 days
  earlier each year: Ramadan
  is expected about 8 February 2027, ten days before 18 February 2026
  [S53]; the 2027 date is a forecast [S53]. Eid al-Fitr 2027
  is forecast for 9 or 10 March and Eid al-Adha for 16 or 17 May
  [S53]. Dates follow moon sighting, so confirm each year.
- Align comparisons by event, not by date; see
  [baselines](frameworks/baselines-seasonality.md).
- Behaviour in Ramadan: buying and browsing move to the evening and
  late night; daily rhythms and conversion hours shift. Check
  hour-of-day reports and suggest scheduling changes through the
  Performance Lead `[judgment]`.
- Public holidays follow the federal rules: Eid al-Fitr, Arafah, Eid
  al-Adha, Hijri New Year, the Prophet's birthday, New Year and
  National Day on 2 and 3 December [S54][S55].
- Summer (June to August) empties the cities of many residents;
  seasonal index per client, not per country.

## The 2022 weekend change
- The working-week facts (federal and Dubai government from 1 January
  2022, private-sector variation) are in the uae-market pack's working
  week file: [uae-market](../uae-market/SKILL.md).
- In multi-year trends mark the break at 1 January 2022 and compare
  weekday patterns only inside one regime. B2B clients (Tharwa) saw
  lead timing and call-booking days move; check by weekday before
  scheduling reports or alerts. Friday midday is also quiet because of
  prayer time `[judgment]`.
- Week start: confirm with the client whether their week runs Monday to
  Sunday or otherwise, and use that consistently.

## Languages and layout
- Bilingual reports: English first for most clients; Arabic summary
  for clients who read it. Write natural Modern Standard Arabic suited
  to the Gulf; have the Account Manager check client-facing text.
- Right-to-left rendering: set text direction on the block containing
  Arabic plus its punctuation; numbers run left to right [S73].
- Report dimensions by language (ad language, page language, WhatsApp
  language) because Arabic and English audiences often differ in
  conversion and value.
- Arabic metric names in the dictionary (see the Tharwa dashboard).

## Saudi and other GCC markets in one report
- **Pegs.** AED at 3.6725 to the dollar [S201]; the riyal at 3.75
  [S230]. So 1 AED = 3.75 / 3.6725 = 1.0211 SAR, and SAR 1 = AED
  0.9793. Convert once, at the peg, and say so; never add AED and SAR.
- **Tax basis.** Compare revenue ex VAT: UAE VAT 5% [S200], Saudi
  VAT 15% `[unverified]`. Divide gross by 1.05 or 1.15 first.
- **Revenue per spend,** both in AED ex VAT, with shop orders as the
  count. Worked: UAE gross AED 1,026,000 / 1.05 = 977,143; spend AED
  214,000; 4.57 per AED. Saudi gross SAR 1,290,000 / 1.15 = SAR
  1,121,739 x 0.9793 = AED 1,098,557; spend SAR 295,000 = AED
  288,903; 3.80. Blend (977,143 + 1,098,557) / (214,000 + 288,903) =
  4.13.
- **Clock and week.** Saudi Arabia is UTC+3 all year, an hour behind
  GST (UTC+4) `[unverified]`; its weekend is Friday and Saturday
  `[unverified]`. Cut each market's days by its own clock and say it;
  a late order in Riyadh lands on the same GST day an hour later.
- Check Saudi Ramadan and national-day dates in the
  [uae-market](../uae-market/SKILL.md) pack before comparing.

## Leads analytics does not see
- Many UAE leads arrive by WhatsApp and phone. Build capture: call
  tracking numbers per channel, click-to-chat links with a source code,
  and CRM or sheet logging by the person who answers. Report the
  undercount as a ratio from a matched sample.
- Dispatcher and reception logs are the source of truth for service
  clients (Daleel, Sahaab). Treat them as data: train the log owner on
  source columns.
- Cash on delivery (Rimal, 28% of orders) confirms late and returns
  are high; use confirmed, delivered revenue for efficiency numbers.

## Platforms and market behaviour
- Instagram, TikTok, Snapchat and WhatsApp dominate consumer attention;
  LinkedIn matters for B2B (Tharwa). Report each with platform-native
  definitions, then the anchor outcome.
- Marketplaces and delivery apps keep their own data; ask for exports
  and treat them as a separate channel. Compare marketplace returns
  with ecommerce retail-media-measurement.md.

## Data protection
- The federal personal data law (Decree-Law 45 of 2021) took effect on
  2 January 2022 [S41]. Its status, including the executive
  regulations, is kept in the [compliance](../compliance/SKILL.md)
  pack (data protection file), as at 25 November 2026. Free zones keep separate
  regimes [S44]. Healthcare data is under its own law [S41]. Rules for
  reports are in [personal data](frameworks/personal-data-reports.md).

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
