# Framework: email and CRM list health, read as an analyst

Advice only: not a service we sell. We send no campaign or bulk email
and no WhatsApp marketing; this reads a list the client sends itself.

## When to use
Weekly for any client that sends email or keeps a CRM list, and before
any email result enters a report. The CRM and email specialist advises
the fixes and the client sends; the analyst reads the numbers, judges
the trend and says what the data cannot see. Method for sending lives in
the crm-email-specialist pack (deliverability playbook, metrics after
mail privacy protection).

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
  `[judgment]`; send those with consent one "still want this?"
  mail, or drop them. No consent on file: no mail.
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
  feedback loop): reputation and spam rate. The client's domain holder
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
The send: 18,400 sent, 17,800 delivered (600 bounces: 258 hard, 342 soft). Hard
bounce 258 / 18,400 = 1.4 per cent: inside the line. The mailbox dashboard
shows spam rate 0.18 per cent: above 0.10, below 0.30. Unique clicks 4.1 per
cent of delivered, up from 3.6; orders from the CRM 61 (AED 8,400). Reading:
healthy outcomes, one early warning. 31 per cent of sends went to people with
no click in 180 days, and the extra complaints sit there. Action: the CRM and
email specialist advises the client to suppress the sunset pool and send one
"still want this?" email to those in it who gave consent (none to the others);
owner and date set; recheck spam rate in two sends. Gap named: Apple Mail opens
are not used, and the dashboard covers only mailbox users of one provider.

## Re-read 2026-12-14: what the Gmail guideline page says [S14103]
The sender page for Gmail, read today, is the primary source for the
lines above, and it corrects one note in "Tools": the Postmaster setup
page can now be read [S14104]. What both pages state:
- All senders to Gmail: SPF or DKIM, valid forward and reverse DNS
  (PTR), TLS, spam rate below 0.3 per cent in Postmaster Tools, a
  message in the Internet Message Format standard (RFC 5322), and no
  impersonation of Gmail From headers [S14103].
- Above 5,000 messages a day to Gmail: SPF, DKIM and DMARC (policy may
  be none), From domain aligned with the SPF or DKIM domain, and
  one-click unsubscribe on marketing mail through the
  `List-Unsubscribe` and `List-Unsubscribe-Post` headers, beside a
  visible unsubscribe link [S14103].
- DKIM key of 1024 bits or longer for personal Gmail; 2048 is
  recommended [S14103].
- Postmaster Tools shows data only for a verified domain; add the DKIM
  or SPF domain, verify with a DNS TXT or CNAME record (up to 10
  minutes), and add readers by Google account [S14104].
- The page does not say "below 0.10 per cent" as a rule; the 0.10 line
  is kept here as a working target that sits well inside the 0.3
  ceiling `[judgment]`. Check the Postmaster help article on spam rate
  for the wording the day you report.

## Decision rules
1. **Whose number.** A rate from the mailbox provider's dashboard
   outranks your platform's complaint count; they use different
   denominators. Report both and name the source of each.
2. **Authentication fault before content fault.** A deliverability drop
   at one provider with flat engagement elsewhere: ask the specialist
   to check SPF, DKIM, DMARC alignment and PTR first.
3. **Size gate.** At 5,000 or more a day to one provider, the DMARC and
   one-click rules apply; below it they are still the safe default.
4. **Sunset first, then ask once.** Advise the client to suppress the
   never-engaged pool, then send one "still want this?" mail to those in
   it who gave consent; no consent on file, no mail. Do not delete rows
   until the CRM owner confirms the consent record.

## Traps
- Reading a Postmaster spam rate of 0.0x on a day with low volume:
  the dashboard may show nothing at small
  volumes `[judgment]`; report "no data".
- A new sending subdomain with no history read against the parent
  domain's reputation.
- Counting a click as human when it arrives seconds after delivery
  (link scanners).
- Comparing Arabic and English sends in one rate; split them.

## Choosing
- Provider dashboard: fits a domain with enough Gmail volume and a
  verified domain; does not fit a small list, where it may show nothing
  and a seed test or the platform's bounce data is the near
  alternative (a hint only).
- Click-per-delivered: fits any list after mail-privacy opens became
  unreliable; opens fit only as a trend inside one provider.
- Monthly sunset review: fits a promotional sender; a transactional
  stream does not need one and must stay on its own sending identity.
Choose the metric by what the data source can see, then judge it
against the provider's own page.

Sources: [S132], [S215], [S216], [S14103], [S14104].
