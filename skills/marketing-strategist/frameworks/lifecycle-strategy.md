# Lifecycle, CRM and retention strategy

Verified: 2026-12-10. The strategist decides the lifecycle plan; the
CRM and email specialist builds it. Consent rules sit in the
[measurement](../../measurement/SKILL.md) consent file and the
[compliance](../../compliance/SKILL.md) pack.

## When to use

Any client with repeat buying, contracts, subscriptions or referrals,
or with an unused list (Rimal: 9,400 addresses, welcome email only;
Tharwa: 1,900 contacts never emailed; Daleel: 31 per cent rebook).

## How, in order

1. **Prove the lifecycle is worth the effort.** Compute the repeat
   share: repeat or referral revenue over total. Above about 30 per
   cent, build the cohort and flywheel view (see
   [growth models](growth-models.md)); below, fix acquisition first
   [judgment].
2. **Draw the lifecycle stages**: lead, first purchase, onboarding,
   second purchase, habit, at risk, lapsed, advocate. For each stage
   write one number (a rate or a day count) and its source.
3. **Cohort table.** Group customers by first-purchase month; track
   reorder at 30, 60, 90 and 180 days. Rimal reorders 34 per cent
   inside 90 days (fixture). Done when the curve flattens at a known
   level. Where records are partial, mark the table an estimate.
4. **Find the leak that costs most.** Compare drop-off per stage times
   customer value. Typical Gulf leaks: no second-purchase prompt, no
   reminder before the service lapses (annual contracts), refused cash
   on delivery, no post-visit review ask.
5. **Pick the plays and the channel for each.**
   - Welcome and onboarding, replenishment, win-back, annual renewal,
     referral, review request, loyalty, birthday or Eid message.
   - Channel by consent and behaviour: WhatsApp Business for service
     and order updates and for opted-in offers; email for content and
     receipts (62 per cent of Rimal opens are Apple Mail, so open rate
     is inflated by privacy features: judge on clicks and orders); SMS
     for time-critical reminders. Marketing messages need consent and
     the sender's approvals; the strategist never sends.
6. **Set the economics.** Value of a saved or repeat customer from the
   unit-economics file; cap spend on win-back by contribution; loyalty
   cost as a share of margin, not of revenue. Never state a margin the
   brief did not give ([figures not given](../checklists/figures-not-given.md)).
7. **Write the brief to the CRM specialist** (what, who, when, which
   consent basis, what success is). The specialist owns flows,
   segmentation build, templates and deliverability. The strategist
   reviews the plan against the cohort numbers each quarter.
8. **Measure with a holdout.** Keep 10 per cent of a segment out of a
   new play for 4 to 8 weeks to see lift [judgment]; with a list under
   a few thousand, the test is underpowered: say it and use before and
   after with a note ([incrementality](../../measurement/SKILL.md)).

## UAE and Gulf points

- Consent: PDPL and marketing-message rules apply to WhatsApp, email
  and SMS; the client confirms the consent basis. Route to the
  compliance pack; never state that a list is compliant.
- Arabic and English by customer language, kept on the record.
- Ramadan and Eid shift send times to the evening; weekends are Saturday
  and Sunday.
- Loyalty or points schemes can need approvals in some sectors;
  route to the compliance owner.

## Common failures

- Discount-only retention that erodes margin. Detect: repeat rate
  rises, contribution per order falls.
- Counting opens as success. Fix: orders and revenue per send.
- A list bought or scraped. Refuse; route to compliance.

## Worked example: Rimal Roastery

List 9,400, consent on record for 6,100. Reorder inside 90 days 34 per cent.
Plan: a replenishment prompt at day 21 and 35 (whole beans last about that long:
`[unverified]`, the founder confirms), a subscription offer after order two, a
win-back at day 75 capped at the contribution of AED 53.59 an order. Holdout: 10
per cent of the 6,100. The client approves sends (release level, LEDGER 4a). The
CRM specialist builds the flows in Klaviyo.
