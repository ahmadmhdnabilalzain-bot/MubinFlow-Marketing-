# Cost per approved piece, and WhatsApp message cost

**Trigger:** monthly close; a new retainer is priced; a client asks
what output costs; a WhatsApp programme starts or changes.
**Inputs:** run logs, time entries, tool inventory, freelancer
invoices, the community manager's message volumes.
**Output:** two lines in the cost section of the `ops-review`
(see [cost control](cost-control.md)).

## Cost per approved piece

`cost per approved piece = (model spend + allocated tools +
freelancer fees + staff review hours x rate) / pieces approved by a
person in the month`.

1. List pieces by type (post, ad set, email, report). Count only
   pieces a person approved; rejected or abandoned runs are cost, not
   output. Done when counts match the approvals log.
2. Sum all cost for the same scope, including the review time of the
   person who approved. Done when each cost line is in AED and the
   dollar rate is stated.
3. Divide. Report per type, with n. Under 10 pieces a month, report
   the range, not the mean [judgment].
4. Compare with the three-month trend and with the same type done by
   a freelancer. Done when the gap has a driver named.

Decision points: a cost per piece falling while rework rises is not a
saving; check first-pass yield (see
[flow metrics](../frameworks/flow-metrics.md)). The managing director
uses this figure for pricing; hand it over, do not price.

## WhatsApp message cost

Meta's pricing is per message, by category (marketing, utility,
authentication, service) and by recipient country, and the rate card
changes on a published calendar [unverified]. A search result this
session said service messages, free inside the 24-hour window until
1 October 2026, became chargeable from that date, at the utility
rate [unverified]. I could not open Meta's page, so a person reads
the live table before any figure is quoted.

1. Count messages sent last month by category from the platform
   report and the community manager's log. Done when totals match
   the provider invoice.
2. Price each category at the live rate for the UAE; record the
   date the rate was read.
3. Add the provider's own fee if a solution partner is used.
4. Cost per conversation outcome = message cost / booked enquiries.
   Marketing templates are always charged and need recorded consent
   (see [compliance](../../compliance/SKILL.md)); a template message
   is a release.

Failure modes: pricing from an old conversation-based table (the
model is deprecated [unverified]); counting only marketing sends;
forgetting that a reply outside the window needs a template.
**Effort:** one hour monthly.
