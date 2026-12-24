# Google Ads build example: Najm Cooling, AC repair calls

Verified: 2026-12-13

Fictional AC repair firm in Sharjah. Goal: phone calls from homes in
Sharjah and Ajman. Budget AED 6,100 a month. A booked job is worth AED
350 gross; break-even cost per call AED 70; target AED 20.

Destination: phone call (dispatch answers 07:00 to 22:00)

Figures are invented for teaching, not benchmarks. Method:
[Search build](../../playbooks/google-ads-build.md).

The client chose Arabic and English for this order (5bf).

## Every setting chosen

- Campaign: Search; schedule 07:00 to 22:00 only, since calls obey the
  schedule ([Google Search](../../playbooks/google-search.md)).
- Location: presence in Sharjah and Ajman; strict service area [S48].
- Budget: AED 200 a day (6,080 over 30.4 days); 200 >= 10 x 20 [judgment].
- Conversions: calls over 60 seconds primary; booked jobs imported
  later with GCLID [S4261][S4273].
- Bid: Maximise conversions, then Target CPA at the observed CPA once
  30 conversions exist in 30 days [S4255].
- Keywords: exact and phrase ("ac repair sharjah"); negatives for jobs,
  parts, DIY, courses [S4254].
- Ads: Arabic and English in separate ad groups; call asset on [S4258].

## The build as JSON (the checker passes it)

```json
{ "platform": "google", "client": { "sector": "home_services" },
  "budget": { "daily": 200, "targetCpa": 20, "monthly": 6100 },
  "google": { "bid": "max_conversions",
    "matchTypes": ["phrase", "exact"] },
  "conversions": { "primaryCount": 1, "enhanced": true,
    "offline": true, "gclid": true, "route": "data_manager" },
  "search": { "matchTypes": ["phrase", "exact"], "negatives": true,
    "headlines": ["AC repair in Sharjah", "Same day technicians",
      "Call now", "Fixed price quotes", "All brands serviced",
      "Open until 10 pm"],
    "descriptions": ["Call dispatch for a visit today.",
      "Clear quote before any work starts."],
    "adsPerGroup": 2 } }
```

## The non-expert's version

Ads on all 24 hours, broad "ac" keyword, calls counted from one second,
Target ROAS with no values.

- Night calls ring out; clicks are paid, jobs are lost.
- One-second calls include wrong numbers.
- Target ROAS without trusted values is an error [S4256].

Cost to the client: AED 6,100 buys missed calls.

## Traps in this case

- **Ads running when nobody answers.** The schedule is 07:00 to 22:00
  because calls obey it; a night click is a lost job.
- **Counting every call.** One-second calls include wrong numbers;
  over 60 seconds is the primary action.
- **Target ROAS with no values.** A call has no trusted value until
  booked jobs are imported.
- **Presence or interest in the location.** Presence only, so a
  searcher in another emirate is not charged.
- **Mixed languages in one ad group.** Arabic and English go in
  separate ad groups.

## Choosing

- **Calls or a form.** Calls for an urgent repair; a form for
  planned servicing when staff cannot answer.
- **Exact or phrase.** Exact for the core terms, phrase to find
  neighbours; both with the negative list.
- **When to set a target.** At 30 conversions in 30 days, at the
  observed cost, not below.
