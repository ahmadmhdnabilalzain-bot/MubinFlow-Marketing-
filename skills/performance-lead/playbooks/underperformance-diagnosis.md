# Playbook: diagnose underperformance

**Trigger.** A channel is red against its floor, or blended
efficiency or qualified leads miss target for two weekly reads.
**Inputs.** The channel's reports, change log, tracking audit, lead
records, creative list, landing-page data, sales follow-up log.
**Output.** A diagnosis naming one layer, with evidence, feeding the
`optimisation-plan`.

## The order and why

Work down the list and stop at the first layer that fails. A later
layer cannot be read while an earlier one is broken.

1. **Tracking.** Are conversions counted correctly and completely?
2. **Traffic quality.** Is the right audience arriving?
3. **Creative.** Is the message earning the click and the intent?
4. **Offer.** Is the proposition worth acting on at this price?
5. **Landing page.** Does the page turn visits into enquiries?
6. **Sales follow-up.** Do enquiries become customers?

## Steps and tests

1. **Tracking.** Compare platform conversions with business-side counts for
   the same dates. A gap beyond the measurement pack's tolerances (platform
   claims above 1.3 times the orders; analytics leads more than 15 per cent
   off the CRM), or a step change on a date, points to a tag, consent or
   deduplication fault. Check the tag fires once per event, call and
   WhatsApp clicks are counted, the right event is the optimisation goal,
   and the time zone and currency are right
   ([UAE angle](../uae.md)). Done when the gap is explained or fixed.
2. **Traffic quality.** Read the search-terms or placement report for
   irrelevant terms; the geography and language mix; share of new
   against returning users; bounce and engagement by source; invalid
   clicks credited by Google [S10]. Done when you can state the share
   of spend on queries or audiences that cannot buy.
3. **Creative.** Check click-through rate and frequency trend, the
   number of live angles, the fatigue signs
   ([creative lever](../frameworks/creative-lever.md)). If click-
   through rate is healthy but conversion is low, move on.
4. **Offer.** Compare price and terms with competitors' live ads and
   with the offer the audience sees; ask sales what objections arise
   in calls and WhatsApp. If objections are about price, delivery
   time or trust, the ads are fine and the offer is the issue.
5. **Landing page.** Compare mobile and desktop conversion, load
   time, form length, WhatsApp and call prominence, Arabic parity.
   Hand a hypothesis list to the CRO specialist
   ([review conversion](../checklists/review-conversion.md)).
6. **Sales follow-up.** Measure response time to leads, contact
   rate, booked rate and show-up rate. Response speed is decisive:
   one study reported a lead contacted within an hour was nearly
   seven times as likely to be qualified as one contacted later
   [S14][unverified]. Done when you can quote median response time from
   lead timestamp to first human reply.

## Decision rules

- Tracking gap above those tolerances: hold scale decisions until fixed;
  continue spend only at the current level.
- More than 25 per cent of spend on irrelevant queries: fix negatives
  and match types before touching creative [judgment].
- Median response above 15 minutes for a high-intent service: fix
  follow-up before spending more; more leads into a slow desk is
  waste.
- Two layers failing: fix the earlier one, re-read after one
  conversion cycle.

## Worked example: Sahaab Skin Clinic

Tracking counts page views only, so reported "conversions" are
visits. Cost per booked consultation cannot be read. Diagnosis:
layer 1. Action: count call clicks, WhatsApp clicks and the booking
form as conversions; upload booked and attended consultations weekly
from the front desk ([lead quality loop](lead-quality-loop.md)).
Nothing else is judged until two weeks of clean data exist.

## Failure modes

- Rewriting creative when the form is broken.
- Blaming the market for an offer problem.
- Skipping layer 6 because sales belong to the client; it is still
  yours to report ([performance story](performance-story.md)).

## Effort

One to three hours.
