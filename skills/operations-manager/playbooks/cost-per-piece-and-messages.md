# Cost per approved piece, and WhatsApp message cost

**Trigger:** monthly close; a new package is priced; a client asks
what output costs or what its own WhatsApp sends cost.
**Inputs:** run logs, time entries, tool inventory, supplier
invoices, the message volumes from the platform.
**Output:** two lines in the cost section of the monthly operations figures
(see [cost control](cost-control.md)).

## Cost per approved piece

`cost per approved piece = (model spend + allocated tools +
staff review hours x rate) / pieces approved by the
client in the month`.

1. List pieces by type (post, ad set, report). Count only
   pieces the client released; rejected or abandoned runs are cost, not
   output. Done when counts match the approvals log.
2. Sum all cost for the same scope, including the review time of the
   person who reviewed. Done when each cost line is in AED and the
   dollar rate is stated.
3. Divide. Report per type, with n. Under 10 pieces a month, report
   the range, not the mean [judgment].
4. Compare with the three-month trend for the same type. Done when the gap has
   a driver named.

Decision points: a cost per piece falling while rework rises is not a
saving; check first-pass yield (see
[flow metrics](../frameworks/flow-metrics.md)). The figure may be read
when the owner sets prices (4qq); hand it over, do not price.
