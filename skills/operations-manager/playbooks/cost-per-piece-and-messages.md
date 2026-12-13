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
   pieces the client released; rejected or abandoned runs are cost, not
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

Verified: 2026-12-10

Meta charges per message, since 1 July 2025, by category (marketing,
utility, authentication, service) and by the user's country, and only
for messages from the business [S66]. Rules that move the cost [S66]:

- Marketing templates are always charged.
- From 1 October 2026 service messages are charged again, with the
  first 1,000 per business phone number each month free (no
  roll-over). Unresolved (pricing page read 11 Dec 2026): the site
  says service messages are not charged, yet the rate card lists a
  charge. Write the rate as the symbol r_service, read the page on
  the day of the quote and record the date; rely on neither figure.
- A free entry point window opens when a business answers within 24
  hours a user who came from a click-to-WhatsApp ad: marketing,
  utility, authentication and service messages in it are not charged.
- Rates change only on 1 January, April, July or October; a card for
  1 January 2027 is already published. An AED rate card exists as a
  download on the same page; read the UAE row there, not a blog.

1. Count messages sent last month by category and by free window
   from the platform report and the community manager's log. Done
   when totals match the provider invoice.
2. Price each category at the UAE rate in the AED card; record the
   card's effective date.
3. Add a solution partner's fee if one is used.
4. Cost per outcome = message cost / booked enquiries. Marketing
   templates need recorded consent (see
   [compliance](../../compliance/SKILL.md)); a template is a release.

Failure modes: pricing from the old conversation-based table; counting only
marketing sends;
forgetting that a reply outside the window needs a template.
**Effort:** one hour monthly.
