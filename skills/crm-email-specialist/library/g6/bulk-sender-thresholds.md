# Bulk-sender thresholds: the providers' lines, one by one

Verified: 2026-12-13

Gmail, Yahoo and Outlook publish what a high-volume sender must meet.
Our stop rules sit inside them ([stop rules](../../frameworks/stop-rules.md)).
This file lists each line with its source so a number is never quoted
from memory. Compliance is never claimed: say "meets the published
line on the date checked".

## When to use, and when not

Use at domain set-up, each quarter, and when mail goes to spam or
bounces with 5.7.x. Not for small senders as a legal test: the lines
bind at 5,000 a day, but good practice applies to every volume.

## The lines

- **Bulk threshold**: Gmail over 5,000 a day to Gmail [S6100]; Outlook
  over 5,000 a day [S6101]; Yahoo "bulk senders", no number on the page
  read [S6102].
- **SPF and DKIM**: Gmail and Yahoo both for bulk; Yahoo at least one
  for all senders; Outlook both must pass.
- **DMARC**: published, p=none or stricter, and passing (all three).
- **Alignment**: the From domain aligns to the SPF or the DKIM domain
  (Gmail, Yahoo; Outlook asks DMARC to pass).
- **Spam rate**: Gmail under 0.10 per cent, never 0.30 or more; Yahoo
  under 0.3; Outlook no figure on the page read.
- **Unsubscribe**: Gmail one-click plus a visible link; Yahoo one-click
  (the RFC 8058 POST advised) and unsubscribes honoured within 2
  days; Outlook a functional link.
- **DKIM key**: Gmail 1024 bits or more, 2048 advised; Yahoo 1024 or
  more; Outlook no figure.
- **When it fails**: Gmail rejects with 5.7.26; Yahoo enforces in
  stages; Outlook sends to Junk, then may reject with 550 5.7.515.

One-click unsubscribe means two headers, `List-Unsubscribe` with an
HTTPS address and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`,
DKIM-signed, and a POST that needs no login [S6103].

## Rules: rule, start, depart, trap

1. **Meet the strictest line for the whole domain.** Start: the
   Gmail row. Depart: none; one standard is cheaper than three.
   Trap: an agency that counts only its own sends and not the
   client's other tools on the same domain.
2. **Separate streams.** Start: a subdomain for marketing, one for
   service mail; one IP per message type where you own IPs. Trap: a
   complaint on the newsletter dragging order confirmations.
3. **Read the complaint rate where it is published.** Postmaster Tools
   for Gmail ([S6119]); Yahoo's complaint feedback loop; for Outlook
   use the platform's report (SNDS not read here) [judgment]. Trap: dividing
   complaints by sent when
   the provider divides by delivered to the inbox.
4. **Date every check.** Providers change. Quote the page and the day.
5. **A change is ramped.** After a new IP, new header structure or new
   format, send the changed share slowly [S6100].

## Run here

The connect-email package named in `SKILL.md` checks SPF, DKIM, DMARC
for a domain. In this session no domain was checked: no client domain
exists. `scripts/email-check.mjs` checks the two unsubscribe headers
of a raw message and the size of the HTML.

## Choosing

- **Subdomain per stream** fits an agency-run client with a shop and
  a newsletter; not a three-person firm sending 300 a month, where one
  authenticated domain is enough.
- **Dedicated IP** fits steady volume of roughly 100,000 a month or more
  [judgment] ([ESP and IP choice](esp-and-ip-choice.md)); not a small or
  irregular sender, who keeps a good shared pool.
- **p=none DMARC** fits the first weeks of monitoring; not a domain
  that has run clean for months and wants spoofing stopped.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Every number carries source and date; stream split recorded; one-click
headers tested on a real message; complaint rate read at the provider.
