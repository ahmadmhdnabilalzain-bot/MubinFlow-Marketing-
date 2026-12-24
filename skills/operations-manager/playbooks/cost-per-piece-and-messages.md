# Cost per approved piece, and WhatsApp message cost

**Trigger:** monthly close; a new package is priced; a client asks
what output costs or what its own WhatsApp sends cost.
**Inputs:** run logs, time entries, tool inventory, freelancer
invoices, the message volumes from the platform.
**Output:** two lines in the cost section of the `ops-review`
(see [cost control](cost-control.md)).

## Cost per approved piece

`cost per approved piece = (model spend + allocated tools +
freelancer fees + staff review hours x rate) / pieces approved by the
client in the month`.

1. List pieces by type (post, ad set, report). Count only
   pieces the client released; rejected or abandoned runs are cost, not
   output. Done when counts match the approvals log.
2. Sum all cost for the same scope, including the review time of the
   person who reviewed. Done when each cost line is in AED and the
   dollar rate is stated.
3. Divide. Report per type, with n. Under 10 pieces a month, report
   the range, not the mean [judgment].
4. Compare with the three-month trend and with the same type done by
   a freelancer. Done when the gap has a driver named.

Decision points: a cost per piece falling while rework rises is not a
saving; check first-pass yield (see
[flow metrics](../frameworks/flow-metrics.md)). The figure may be read
when the owner sets prices (4qq); hand it over, do not price.

## WhatsApp message cost

Advice only: not a service we sell. We run no WhatsApp campaigns; use this
only to tell a client what its own sends cost.

Verified: 2026-12-14

Meta charges per message, since 1 July 2025, by category (marketing,
utility, authentication, service) and by the user's country, and only
for messages from the business [S66]. Rules that move the cost [S66]:

- Marketing templates are always charged.
- From 1 October 2026 service messages are charged again, with the
  first 1,000 per business phone number each month free (no
  roll-over). The developer page (11 Dec 2026) and the AED card agree;
  the consumer site (free service, 72 hours) lags [S16900][S16903].
  UAE service rate read 14 Dec 2026: AED 0.0576 a delivered message,
  utility 0.0576, marketing 0.2115, same on 1 January 2027
  [S16901][S16902]. Keep r_service in a quote with its read date.
- A free entry point window opens when a business answers within 24
  hours a user who came from a click-to-WhatsApp ad on the phone app:
  the first reply is free and the window lasts up to 7 days; marketing,
  utility, authentication and service messages in it are not charged
  [S16900].
- Rates change only on 1 January, April, July or October; a card for
  1 January 2027 is already published. An AED rate card exists as a
  download on the same page; read the UAE row there, not a blog.

1. Count messages sent last month by category and by free window
   from the platform report and the message log. Done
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
