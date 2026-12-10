# Framework: email and CRM list health, read as an analyst

## When to use
Weekly for any client that sends email or keeps a CRM list, and
before any email result enters a report. The CRM and email specialist
sends and fixes; the analyst reads the numbers, judges the trend and
says what the data cannot see. Method for sending lives in the
crm-email-specialist pack (deliverability playbook, metrics after mail
privacy protection).

## What a senior does, in order
1. **Pull the send table** by send: sent, delivered, hard and soft
   bounces, complaints, unsubscribes, unique clicks, conversions.
2. **Compute rates on delivered mail**, not on sent. Done when each rate
   states its denominator.
3. **Read placement signals** the sender can see: the mailbox
   provider's own dashboard where the domain is verified, complaint
   feedback-loop counts, seed-test placement as a hint only
   `[judgment]`.
4. **Judge against the lines** below; any breach goes to the CRM and
   email specialist the same day, with the send it began on.
5. **Read outcomes, not opens.** Apple Mail Privacy Protection loads
   mail in the background, so opens are unreliable [S132]. Use unique
   clicks per delivered message, then leads and AED from the CRM.
6. **Check the list itself** (duplicates, role addresses, never-engaged
   rows, consent records) with the tests in
   [data quality](data-quality-checks.md), tests 15 to 18.
7. **Report weekly**: four lines (trend of each rate, what changed,
   risk, action with owner and date).

## The lines a senior holds
- **Spam complaint rate:** below 0.10 per cent, and never 0.30 per cent
  or more, as the mailbox provider's tool reports it [S215]; Yahoo also
  asks for below 0.3 per cent [S216]. Yahoo counts the rate against
  mail delivered to the inbox, so your own sum can differ [S216].
- **Unsubscribe:** senders above 5,000 a day need one-click
  unsubscribe on marketing mail [S215]; honour requests within two days
  [S216]. A rising unsubscribe rate before a complaint rise is the
  early warning.
- **Hard bounce:** under about 2 per cent of sent on a send, and
  addresses suppressed after the first hard bounce `[judgment]`. A jump
  after an import means a bad source.
- **Soft bounce:** retry, then suppress after three to five failed
  sends in a row `[judgment]`; a cluster at one domain is a block.
- **Engagement:** the share of the list with no click in 180 days is
  the sunset pool; keep it under about 30 per cent of active sends
  `[judgment]` and re-permission or drop it.
- **Click-to-lead:** unique clicks that become CRM leads inside the
  lag of the sales cycle; a falling ratio with flat clicks is a page or
  form fault, not an email fault.
- Authentication (SPF, DKIM, DMARC) is a precondition, not a metric;
  confirm it with the specialist [S215].

## Trend reading
A single week is noise. Use a four-week median; flag a rate that
moves by more than twice its recent spread
([signal vs noise](signal-vs-noise.md)). Compare sends of the same
type and weekday; a newsletter and a flash sale differ by nature.

## UAE and Gulf specifics
- Consent: opt-in records, the right to unsubscribe and sender
  identification follow the compliance pack (electronic-marketing.md,
  data-protection.md); report consent gaps, never rule on them.
- Language: report Arabic and English sends apart; right-to-left
  rendering faults show as a click drop on one language.
- Calendar: Ramadan evening sends and Eid weeks move open and click
  times ([baselines](baselines-seasonality.md)); do not read a fall
  as list decay before aligning the period.
- WhatsApp lists have their own health (opt-in, blocks, quality
  rating); read them with the crm-email-specialist pack
  (whatsapp-cost-model.md) and say which channel a figure is for.
- Personal data stays out of the report: aggregate counts only
  ([personal data](personal-data-reports.md)).

## Tools
- **Mailbox provider dashboards** (Gmail's Postmaster tool, Yahoo's
  feedback loop): reputation and spam rate. A person with domain access
  reads them and pastes the figures; the agent cannot log in. The help
  page for Postmaster could not be read on 2026-12-10
  `[unverified]`; thresholds above come from the sender guidelines.
- **Email platform and CRM exports:** the send table and list table.
- **Seed or inbox-placement tests:** a hint; never a report headline.

## Common failures and how to catch them
- Reporting opens as success. Catch: a rate headline with no click or
  AED beside it.
- Rates on sent, not delivered. Catch: denominator missing.
- Mailing a stale list after a pause. Catch: last-click date older than
  the sunset line.
- Counting security-scanner clicks as people. Catch: clicks within
  seconds of delivery; filter where the platform allows.

## Worked example: Rimal Roastery newsletter, week 48
The send: 18,400 sent, 17,800 delivered (600 bounces: 258 hard, 342
soft). Hard bounce 258 / 18,400 = 1.4 per cent: inside the line. The
mailbox dashboard shows spam rate 0.18 per cent: above 0.10, below
0.30. Unique clicks 4.1 per cent of delivered, up from 3.6; orders
from the CRM 61 (AED 8,400). Reading: healthy outcomes, one early
warning. 31 per cent of sends went to people with no click in 180
days, and the extra complaints sit there. Action: the CRM and email
specialist suppresses the sunset pool from promotional sends and runs
one re-permission email; owner and date set; recheck spam rate in two
sends. Gap named: Apple Mail opens are not used, and the dashboard
covers only mailbox users of one provider.
