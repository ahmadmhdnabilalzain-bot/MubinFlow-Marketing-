# Bulk-sender thresholds: the providers' lines, one by one

Verified: 2026-12-14 (Google, Yahoo, Microsoft pages re-read)

Gmail, Yahoo and Outlook publish what a high-volume sender must meet.
Our stop rules sit inside them ([stop rules](../../frameworks/stop-rules.md)).
This file lists each line with its source so a number is never quoted
from memory. Compliance is never claimed: say "meets the published
line on the date checked".

## When to use, and when not

Use at domain set-up, each quarter, and when mail goes to spam or
bounces with 5.7.x. Not for small senders as a legal test: the lines
bind at 5,000 a day, but good practice applies to every volume.

## The lines (re-read 2026-12-14)

- **Bulk threshold**: Gmail 5,000 or more a day to personal Gmail
  [S16200]; Outlook 5,000 or more to Microsoft consumer services from
  one From domain [S16203]; Yahoo "bulk senders", no number on the
  page [S16202].
- **SPF and DKIM**: Gmail, Yahoo and Outlook all ask both of bulk
  senders; Yahoo and Gmail ask at least one of every sender. SPF is
  checked, and aligned, on the Return-Path domain (client-onboarding
  `setup-domain-email.md` section 3, S40303).
- **DMARC**: published, p=none or stricter, and passing, at all three
  [S16200][S16202][S16203]. Yahoo accepts relaxed alignment.
- **Alignment**: the From domain aligns to the SPF or the DKIM
  domain; one of the two is enough at all three.
- **Spam rate**: Gmail under 0.10 per cent, never 0.30; calculated
  daily [S16201]. Yahoo under 0.3, counted on mail that reached the
  inbox [S16202]. Outlook: no figure on the page read [S16203].
- **Unsubscribe**: Gmail one-click headers for marketing mail,
  transactional excluded, honoured within 48 hours [S16201]; Yahoo
  one-click, the RFC 8058 POST advised, mailto accepted, honoured
  within 2 days [S16202]; Outlook: nothing stated [S16203].
- **DKIM key**: Gmail 1024 bits or more, 2048 advised [S16200]; Yahoo
  1024 or more [S16202]; Outlook no figure.
- **PTR and TLS**: Gmail needs a PTR whose name resolves back to the
  same IP, and TLS [S16200]; Yahoo needs forward and reverse DNS
  [S16202].
- **When it fails**: Gmail has ramped enforcement since November 2025
  with temporary and permanent rejections: 4.7.32 and 5.7.32
  alignment, 4.7.23 and 5.7.25 PTR, 4.7.26 and 5.7.26 unauthenticated,
  4.7.27 and 5.7.27 SPF, 4.7.29 and 5.7.29 TLS, 4.7.30 and 5.7.30
  DKIM, 4.7.40 and 5.7.40 no DMARC [S16201][S37500]; table in
  [rejection codes](../../frameworks/rejection-codes.md). Above 0.3 per cent a
  bulk sender gets no mitigation until 7 days below it. Outlook rejects with
  550 5.7.515 [S16203]; its earlier Junk-first stage and dates [unverified]:
  the announcement page returned a block page on 2026-12-14.

One-click unsubscribe means two headers, `List-Unsubscribe` with an
HTTPS address and `List-Unsubscribe-Post: List-Unsubscribe=One-Click`,
DKIM-signed, and a POST that needs no login [S6103]. Gmail says a
mailto link or a body link alone does not meet it, and the header
must hold one HTTPS URL [S16201].

## Rules: rule, start, depart, trap

1. **Meet the strictest line for the whole domain.** Start: the
   Gmail row. Depart: none; one standard is cheaper than three.
   Trap: an agency that counts only its own sends and not the
   client's other tools on the same domain.
2. **Separate streams.** Start: a subdomain for marketing, one for
   service mail; one IP per message type where you own IPs. Trap: a
   complaint on the newsletter dragging order confirmations.
3. **Read the complaint rate where it is published.** Postmaster Tools
   for Gmail ([S6119]); Yahoo's complaint feedback loop, enrolled for every
   DKIM domain [S16202]; for Outlook use the platform's report (SNDS not read
   here) [judgment]. Trap: dividing
   complaints by sent when Yahoo divides by mail that reached the
   inbox [S16202].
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
