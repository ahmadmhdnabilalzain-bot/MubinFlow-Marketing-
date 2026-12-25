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
- Arabic metric names in the dictionary (see the
  [Tharwa dashboard](examples/dashboard-tharwa.md)).

## Two shops or two lines in one report
- **Currency and tax.** AED at 3.6725 to the dollar [S201]. Compare
  revenue ex VAT: UAE VAT 5% [S200]. Divide gross by 1.05 first.
- **Revenue per spend,** in AED ex VAT, with shop orders as the count.
  Worked: Dubai gross AED 1,026,000 / 1.05 = 977,143; spend AED
  214,000; 4.57 per AED. Abu Dhabi gross AED 1,265,000 / 1.05 =
  1,204,762; spend AED 289,000; 4.17. Blend (977,143 + 1,204,762) /
  (214,000 + 289,000) = 4.34.
- **Clock.** The UAE is on Gulf Standard Time (UTC+4) all year; cut
  every day by that clock and say so.
- A request to report on another country's shop is outside scope: say
  so and pass it to the account manager.

## Leads analytics does not see
- Many UAE leads arrive by WhatsApp and phone. Build capture: call
  tracking numbers per channel, click-to-chat links with a source code,
  and CRM or sheet logging by the person who answers. Report the
  undercount as a ratio from a matched sample.
- Dispatcher and reception logs are the source of truth for service
  clients (Daleel, Sahaab). Treat them as data: give the log owner the
  source columns in writing.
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

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Calendar page re-read 2026-12-14 [S14141]
The government portal's public holidays page (dated 29 October 2026)
lists Eid Al Fitr from 1 to 3 Shawwal (four days where the month has 30
days, the 30th counting as a holiday), Eid Al Adha from 10 to 12 Dhu Al
Hijjah, the Hijri New Year, and National Day on 2 and 3 December, and
says Islamic holidays follow moon sighting [S14141]. So every Ramadan
and Eid date in a plan is a forecast until announced.
Run today: from 14 December 2026 to the forecast start of Ramadan on 8
February 2027 is 56 days, and the forecast date sits 355 days after 18
February 2026, so each year the month moves 10 to 11 days earlier.

## Decision rules
1. **Align by event, not by date**; store the event table (start, end,
   source, status forecast or announced) beside the data.
2. **Mark the 1 January 2022 week break** in multi-year series and
   compare weekday patterns within one regime.
3. **Time zone Asia/Dubai** on every account; pull times carry "GST".
4. **AED with a VAT basis** beside every money figure; dollar-billed
   spend converted at the stated peg.
5. **Ramadan hours**: re-cut by hour of day before judging a drop.
6. **Forecast dates carry a re-check date** about two weeks before the
   month.

## Traps
- Last year's Ramadan dates reused by calendar date.
- A weekday pattern read across the 2022 change.
- A drop in July read as lost demand when residents are away.
- A US-time ad account placing late orders on the next day.
- A Eid of three days planned when the month had 30 days.

## Choosing
- Event-aligned baseline: fits any seasonal client; a same-date
  baseline fits only a fixed-date event such as National Day.
- Client-specific summer index: fits hospitality and retail; a country
  index fits nothing.
- Announced dates: replace forecasts as soon as published; before
  that, plan with a range of one or two days and note it.
Choose the comparison by what moves the demand: the moon, the date or
the school year.

Sources: [S53], [S54], [S55], [S14141].
