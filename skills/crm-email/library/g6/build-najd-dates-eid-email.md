# Example: Najd Dates, a bilingual Eid gift-box email

**Advice only: not a service we sell.**

Verified: 2026-12-13

Fictional client: Najd Dates, an online date and gift-box shop in the
UAE. Invented; no real firm is meant.

## Brief

A launch email for an Eid gift box, to 18,000 opted-in customers:
11,000 with Arabic as preferred language, 7,000 English. The send log
shows Gmail app 41 per cent, Apple Mail 33, Outlook for Windows 9,
others 17. The client's operator will paste HTML into the platform.

## Decisions and why

- **Layout: hybrid, one column on phones.** Fits because Outlook for
  Windows is 9 per cent and draws flex and rounded corners badly
  ([rendering](email-client-rendering.md)); a pure flex layout would
  break for one buyer in eleven. Not a plain-text style: a gift box
  needs the picture to sell.
- **Two sends, not one bilingual email.** Language is recorded for
  every contact, so Arabic goes to 11,000 and English to 7,000
  ([RTL Choosing](rtl-email-build.md)). One bilingual email would have
  doubled the length for everyone.
- **MJML, version 5.4.1, pasted as compiled HTML,** because the
  platform's builder would not set direction on columns.
- **Offer in live text:** the box, price and delivery date are text,
  not in the hero image.
- **Streams:** the send goes from the marketing subdomain; order
  confirmations stay on the service subdomain
  ([transactional](transactional-and-newsletter.md)).
- **Send time:** 10:00 on a Thursday, steady rate; the clock was
  fixed, not tested, because six sends are too few to test slots
  ([send time](send-time-method.md)).

## What the check found

The first compile had `dir="rtl"` on the page but `direction:ltr` on
the columns; `direction="rtl"` on the section and `align="right"` on
the text fixed it. The check script then flagged a missing `alt` on
the footer logo and a link named "click here"; both were changed.

## Hand-in

Compiled HTML for each language, plain-text parts, the build sheet
(MJML 5.4.1; tested: Gmail web, Gmail iOS, Apple Mail iOS, Outlook.com;
not tested: Outlook for Windows, Samsung Email), seed-test results and
the saved headers showing one-click unsubscribe. Release stays with
the client's release path.

## Choosing

- Use this pattern when the audience splits by language and one client
  family dominates; it fits a client with an operator pasting HTML.
- For a platform builder that sets direction natively, skip the paste
  and build in the platform.
- Under 2,000 contacts, one language: a single send, no split.
- Delivery cut-off promises: use the logistics partner's published
  date and say the date is an estimate.

## Traps

- A wrong direction on columns while the page says RTL.
- Offer details baked into the hero image.
- Sending order confirmations from the marketing subdomain.
