# Framework: list growth and the opt-in choice

Use to choose single or double opt-in and the growth tactics.

## Single versus double (confirmed) opt-in

- Single: faster growth, more typos and fake addresses.
- Double: verifies the mailbox and blocks malicious sign-ups; M3AAWG
  calls confirmed opt-in the highest standard [S27]. The confirmation
  mail must be simple and ad-free [S27].
- Cost: Mailchimp reported 39 per cent completion on its double opt-in
  in 2017, so most starters never finished [S26]. The data is old; test
  on the client's audience.

Decision rule: use double opt-in for lead-gen and B2B (a fake address
costs a sales call), for any list with bot traffic, and where the
contact might be added by someone else. Use single opt-in with real-time
address validation for e-commerce checkout and loyalty sign-ups, where
the order email confirms the address. [judgment] Always keep consent
proof; see [consent](../playbooks/consent-and-preferences.md).

## Growth tactics that earn consent

- Checkout opt-in box, unticked.
- Welcome incentive tied to a real benefit, not a blanket discount.
- Lead magnets with a clear promise (a VAT deadline calendar for
  Tharwa; a brew guide for Rimal).
- WhatsApp click-to-chat opt-in on product pages and ads, with a
  stated purpose.
- In-clinic or in-store QR forms with staff trained to say what the
  person is joining.
- Referral and competition entries only with separate consent.

## Protect the form

Use bot protection and rate limits on forms; M3AAWG notes list-bombing
defences such as CAPTCHA [S27]. Validate mobile format as E.164
(UAE mobiles +9715x); accept other country codes.

## Failure modes

- Gating essential content behind sign-up on the first visit.
- Importing event attendees, business cards or bought lists.
- Pre-ticked boxes.
