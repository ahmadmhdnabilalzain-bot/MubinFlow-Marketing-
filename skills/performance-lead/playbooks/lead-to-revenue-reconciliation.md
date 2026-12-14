# Playbook: reconcile leads to revenue with a CRM sheet

Verified: 2026-12-14 (time zone [S18229] and the VAT guidance [S19]
re-read that day). **Trigger.** Monthly report, a platform that
claims more leads than sales saw, a client who asks "which channel
made money", or any forecast that must reach revenue.
**Inputs.** Platform lead and conversion exports, the lead log or CRM
export, call tracking export, web analytics export, sales outcomes,
invoices.
**Output.** A reconciled sheet (below), an over-claim ratio per
channel, cost per qualified lead and per closed client, and a
revenue forecast with a range.

## What the agent does and what the client or a connector does

You specify the sheet, write the formulas and read the result. The
client's user pastes the exports (the client's front desk, the analyst, the
Account Manager), or the analyst's dashboard feeds it. No GA4,
Search Console, CRM or Looker Studio connector is built in this
pack: say so in the plan. Where the client has Looker Studio, the
analyst builds the view from your spec; you read it. Platform
reports are read through the exports the platform gives
([tools](../tools.md)).

## The sheet (one workbook, five tabs)

1. **Leads:** one row per lead: lead id, created date and time in UAE
   time, source channel (utm or call-tracking number), campaign,
   enquiry type (call, WhatsApp, form, walk-in), phone key (digits
   only, with country code), language, stage, stage date, junk flag,
   lost reason, owner.
2. **Deals:** lead id, qualified date, proposal date, close date,
   value (AED ex VAT), contribution value, status.
3. **Platform:** per channel and week: spend, platform leads, platform
   conversions, window and attribution setting.
4. **Reconcile:** per channel: platform conversions, CRM leads,
   qualified, closed; over-claim ratio = platform / CRM; unmatched
   rows; junk share.
5. **Forecast:** qualified leads x close rate x value, by cohort
   month, with low, base and high.

## Steps

1. **Fix the keys.** Phone number is the key; email second. Dedupe
   one person who called, messaged and filled a form
   ([UAE angle](../uae.md)). Done when no phone appears twice.
2. **Fix time and money.** All dates in UAE time (UTC+4) [S18229]; value
   ex VAT [S19]; a platform account in another zone or currency gets
   the Rates and offsets sheet ([tools](../tools.md)).
3. **Match platform to CRM** by click id, utm and call number. Count
   unmatched on both sides; unmatched above 10 per cent is a
   tracking fault, fixed before any decision.
4. **Compute the over-claim** per channel. Above 1.3, check windows
   and duplicates first ([measurement governance](measurement-governance.md)).
5. **Judge on cohorts.** Group leads by the month they were created,
   not the month they closed; a 30 to 60 day cycle means the last two
   months are not mature. Mark immature cohorts and do not judge them.
6. **Compute** cost per qualified lead, cost per closed client and
   revenue per AED of media for matured cohorts only.
7. **Forecast** with ranges: qualified x close rate (low = last
   worst quarter, base = median, high = best) x value; show the lag
   ([forecasting](../frameworks/forecasting-ranges.md)).
8. **Write the finding** in business terms for the performance story
   ([performance story](performance-story.md)).

## Choosing

- Client has a CRM export: weekly join on phone number, deduplicated.
- Client has a sheet only: the sheet is the ledger; name the owner who
  updates it weekly.
- Platform total above the ledger: report the ledger, with the platform
  figure beside it and its attribution setting named.
- Dates in two time zones: shift to UTC+4 before any join [S18229].

## Worked example: Tharwa Advisory, one month

Platform view: LinkedIn lead forms 30 leads on AED 7,500; Google 10
leads on AED 4,500 (platforms count 40; the CRM log shows 36 unique
phone keys, 4 duplicates, over-claim 40 / 36 = 1.11). Qualified:
LinkedIn 3, Google 4. Cost per qualified lead: LinkedIn 7,500 / 3 =
AED 2,500; Google 4,500 / 4 = AED 1,125. Close rate 22 per cent:
expected clients LinkedIn 0.66, Google 0.88. Cost per client:
LinkedIn 7,500 / 0.66 = AED 11,364; Google 4,500 / 0.88 =
AED 5,114. Contribution per client over life AED 53,040, first-year
contribution 0.52 x 30,000 = AED 15,600. Both clear the lifetime
value; only Google clears the first-year contribution with room
(5,114 against 15,600 is 3.1 times; LinkedIn 1.4 times). With 3 and 4
qualified leads, every figure is a range, not a point: say "between
one and two clients expected from both channels together". Mark the
month immature until day 60. Decision: hold LinkedIn at the test
share, add qualifying questions, scale Google toward the 40 per cent
of impression share lost to budget in steps
([scale decision](scale-decision.md)).

## Failure modes and how to catch them

- Judging a channel on platform leads: the Reconcile tab shows the
  ratio.
- Judging on closed deals of a cohort not yet mature: the cohort age
  column.
- Gross margin used as contribution: the Deals tab has a
  contribution column.
- Spam counted as leads: junk flag excluded from conversions
  uploaded back ([lead quality loop](lead-quality-loop.md)).
- Sales leaving stages blank: require a stage for 90 per cent of last
  week's leads.

## Effort

Two hours to set up; forty-five minutes a month.
