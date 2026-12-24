# Framework: list growth and the opt-in choice

Verified: 2026-12-14. Use to choose single or double opt-in, set it on
the platform, protect the form and grow the list with consent.
Vendor settings were read on the date above [S12103, S12105, S12108].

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

## The setting on the platform (Klaviyo, read 2026-12-14)

- Opt-in is set per list: Audience, the list, Settings, Consent, "Opt-in
  process". New lists take the account default, except lists made for
  SMS or with "SMS" in the name, which are created double [S12103].
  Changing the account default does not change lists that exist.
- The confirmation email is sent from the account's default sender
  name and address (Settings, General, Account). Set a real brand
  sender before the first double opt-in goes out, or the confirmation
  arrives from a stranger and is ignored [S12103].
- List imports do not trigger double opt-in [S12103]. An import is a
  consent claim the agency makes: keep the proof, and see the
  refused-practices list for bought and borrowed lists.
- SMS: Klaviyo says use double opt-in for SMS lists, because carriers
  often require it. A branded sender ID cannot receive a reply, so the
  confirmation text is skipped for it; the paid-plan "Smart Opt-in" asks
  for a one-time code in the form instead, even on a single opt-in list
  [S12103]. Transactional SMS consent is added at once, with no
  confirmation; promotional consent waits for the confirmation text
  [S12103].
- Turn single opt-in on only when another tool in the sign-up path
  already confirms, or the person meets two confirmations in a row
  [S12103].
- Global unsubscribe on each list, so one unsubscribe suppresses the
  address everywhere [S12105].

Other platforms: the opt-in switch and the confirmation sender are in
different places on Mailchimp, HubSpot and Zoho; open the client's
account and read where it is before promising it [unverified: not read
on the day].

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
- A preference step after sign-up (language, topics, frequency)
  [judgment]. Capture Arabic or English at the first step; see
  [language preference](../library/e3/language-preference.md).

## Protect the form

Use bot protection and rate limits on forms; M3AAWG notes list-bombing
defences such as CAPTCHA [S27]. Validate mobile format as E.164
(UAE mobiles +9715x); accept other country codes.

Server side, in order:
1. A challenge widget (for example Cloudflare Turnstile) is not
   protection until the server calls the Siteverify API with the
   secret key. The token is valid 300 seconds, single use, and can be
   forged, so check it on every submit [S12108].
2. [judgment] A honeypot field hidden from people and screen
   readers: a filled value drops the submission quietly.
3. [judgment] A rate limit per IP and per address (start at 5 a
   minute): a list-bomb floods one inbox with confirmation mail from
   your domain.
4. [judgment] A real-time address check for syntax and the domain's
   MX record; reject role addresses (info@, admin@) on B2B forms only
   if the client agrees.
5. Double opt-in on, for any list that still sees bursts.

Trap: a widget on the page with no server check. Bots post straight to
the form endpoint and never see the widget.

## Choosing

- E-commerce store, checkout sign-up, clean mailbox from order email:
  single opt-in, unticked box, address validation. Not double: a
  second step loses buyers who already gave a working address.
- Lead-gen form on a landing page with paid traffic: double opt-in
  plus Turnstile. Not single: a fake address becomes a wasted sales
  call and a bounce that hurts the domain.
- B2B download with a long cycle: double opt-in on the newsletter only;
  the download itself needs no confirmation.
- SMS or WhatsApp: confirmation step, always; a branded sender ID is
  the exception only because it cannot receive replies.
- In-store QR sign-up: single opt-in with a confirmation SMS or email
  the person can reply to; staff say what they join.
- A list the client already holds with no proof of consent: do not import and
  send nothing, not even to ask; the client asks at the form, the till or the
  page.

## Quality gate

- The opt-in setting is read from the platform and written in the file.
- A test sign-up shows the confirmation sender and the first email.
- The form has a server-checked challenge, a honeypot and a rate limit.
- Consent proof (time, source, wording) is stored with the profile.
- The first send after the import, if any, goes to a small slice.

## Failure modes

- Gating essential content behind sign-up on the first visit.
- Importing event attendees, business cards or bought lists.
- Pre-ticked boxes.
- Confirmation mail from a default sender nobody recognises.
- A widget with no server check; bots never see it.
- Single opt-in plus an open form with no rate limit: one burst of
  fake sign-ups lands your domain's confirmation mail in strangers'
  inboxes and moves the complaint rate in a day.
