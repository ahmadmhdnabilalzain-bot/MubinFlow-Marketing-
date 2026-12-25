# Worked example: set-up for Zaitoon Home Bakery (fictional)

Verified: 2026-12-13. An online bakery in Ajman, run by two sisters, with a
hosted store, a newsletter and a TikTok account of 9,000 followers. The
plan buys Meta and TikTok ads for gift boxes; the sisters send their
own weekly newsletter. Files used: [Meta](../frameworks/setup-meta.md),
[other platforms](../frameworks/setup-other-platforms.md),
[domain and email](../frameworks/setup-domain-email.md),
[tracking audit](../checklists/tracking-audit.md).

## Choosing, written down (route chosen, with reasons)

- Store plugins for the Meta and TikTok pixels: the store has no
  developer and a supported connector. Why not Tag Manager: one more
  place to break, no benefit for two pixels and one site.
- Server events: left to the connector's default; a custom server job
  would cost more than a month of the ad budget.
- Newsletter on a subdomain (news.zaitoon.example), so a spam complaint
  cannot touch order emails. Volume 1,800 a week, under the 5,000 a day
  line, but authentication is set to the larger standard.

## The email records found and fixed

The store host had added one SPF record and the mail provider another.
Pasted into the checker:

    ERROR SPF: 2 SPF records: merge to one
    WARN DMARC: pct=25 is not in RFC 9989; use t=y to stage;
      some receivers still read pct

(The checker prints the WARN on one line; wrapped here.)

The fix: one record listing both senders and ending `~all`; DMARC left at
`p=none` with a report mailbox for three weeks, then quarantine. Rerun
after the merge: `INFO DMARC: p=none: monitoring only; plan the ramp`,
exit 0. Test mails to a Gmail and a Microsoft address showed SPF, DKIM and
DMARC pass in the headers. Postmaster Tools added for the newsletter
subdomain.

## Pixels and the audit

TikTok: the Pixel and the connector's Events API both on, same event
names; one test order shows once in Events Manager. Meta: the dataset
shows one purchase for the test order after the event ID pairing
(browser and server share it). The unique ID for Snapchat is not needed:
Snapchat is not in the plan. Value: order value in AED including VAT, as
the store reports it, stated once for both platforms.

## What was refused

The sisters asked for a TikTok Shop and a Snapchat account "while we are
at it". Neither has a plan line. Set-up waits for a plan change by the
account manager; an unused account is a security and billing surface.

## Hand-in

Record of owners and IDs; the audit with evidence for A, B, C, D;
E (WhatsApp click) logged; F reconciled five test orders against the
store admin with exact agreement. First paid click allowed.
