# Questions: crm-email-specialist, unit F7 (authentication, CRM depth)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### F7-Q1 (basic)
A client asks you to roll DMARC quarantine out to 25 per cent of mail
with `pct=25`. What do you say and do instead?

Expected: RFC 9989 (May 2026) removed `pct`; stage with `t=y` (receivers
  apply one level lower), then drop it. Order: none, quarantine with
  `t=y`, quarantine, reject with `t=y`, reject.

File: frameworks/email-authentication.md

### F7-Q2 (expert)
How many DNS queries does a receiver make at most to find a DMARC
record for a very deep From domain, and what stops the walk?

Expected: Eight. A name of eight or more labels is cut to seven labels
  before the next query; a record with `psd=y` or `psd=n` stops it; two
  valid records at one name are both discarded.

File: frameworks/email-authentication.md

### F7-Q3 (selection)
A client delegates `shop.client.ae` to a web vendor. Strict or relaxed
alignment on `client.ae`, and why?

Expected: Strict (`adkim=s; aspf=s`): relaxed would let any
  authenticated mail from a delegated subdomain align with the apex
  From domain. Check each sender signs with the exact From domain first.

File: frameworks/email-authentication.md

### F7-Q4 (expert)
Which DMARC settings make BIMI ineligible, and what does Gmail also
need?

Expected: `p=none`, `sp=none`, or quarantine with `pct` under 100.
  Gmail needs a VMC or CMC in a PEM file named by `a=`; a bare SVG is
  not shown. SVG Tiny PS, square, solid background, 32 KB or less, at
  least 96 pixels in absolute units.

File: frameworks/email-authentication.md

### F7-Q5 (basic)
Outlook.com returns `550 5.7.515`. First suspicion, and which two
provider codes mean Gmail found no DMARC or no alignment?

Expected: Authentication below the required level; check SPF, DKIM and
  DMARC alignment. Gmail 4.7.40 (5.7.40 permanent: no DMARC record) and 4.7.32
  (5.7.32 permanent: From not aligned); 4.7.31 is not a Gmail code.

File: frameworks/email-authentication.md

### F7-Q6 (basic)
You will upsert 1,001 contacts into HubSpot by email. How many calls,
and what can you not do with `email` as the key?

Expected: 11 calls at 100 records a batch. A partial upsert is not
  supported with `email`; use a custom unique property as `idProperty`.

File: frameworks/crm-bulk-and-flows.md

### F7-Q7 (selection)
You import 8,000 existing subscribers into a Klaviyo list that triggers
the welcome flow. What do you do before and after?

Expected: Pause (manual mode) the flow first; import; the import can
  take a couple of hours, then wait a few more hours before switching
  the flow on. Uploads send no double opt-in.

File: frameworks/crm-bulk-and-flows.md

### F7-Q8 (expert)
A HubSpot workflow may act Monday to Thursday, 9:00 to 17:00. A deal
leaves a 2-day delay on Saturday. When does the next action run?

Expected: Monday, between 9:00 and 9:15 (15-minute spread); the delay
  itself is not moved, the action after it is.

File: frameworks/crm-bulk-and-flows.md

### F7-Q9 (basic)
Dedupe `john.smith@gmail.com` and `johnsmith@gmail.com`; and
`a.b@client.ae` and `ab@client.ae`?

Expected: The first pair is one mailbox (dots ignored on personal
  Gmail). The second pair stays separate: strip dots only for gmail.com.

File: frameworks/crm-bulk-and-flows.md

### F7-Q10 (basic)
A Mailchimp form built outside Mailchimp feeds the API on a double
opt-in audience. Which status, and are those contacts recipients?

Expected: `pending`; not recipients until the confirmation click turns
  them to subscribed.

File: frameworks/crm-bulk-and-flows.md

### F7-Q11 (expert)
A report vendor says no DMARC reports arrive at its address on another
domain. What is missing, and who can change the destination?

Expected: The permission TXT record `client.ae._report._dmarc.<vendor
  domain>` with `v=DMARC1`. If it carries its own `rua` it replaces the
  client's address, on the same destination host only.

File: frameworks/dmarc-rollout-and-reports.md

### F7-Q12 (basic)
Which identity does DMARC use for SPF, and what does `t=y` change?

Expected: SMTP MAIL FROM only, not HELO. `t=y` asks receivers to apply
  one level lower than the policy; it does not change reporting.

File: frameworks/dmarc-rollout-and-reports.md
