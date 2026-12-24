# Playbook: SMS marketing

**Advice only: not a service we sell.**

Verified: 2026-12-06

Trigger: a client wants promotional SMS, reminders or a one-time code
flow. SMS rules in the UAE are regulator rules; follow the text of the
TDRA policy and your provider's registration process.

Inputs: consent records, sender-ID status, SMS gateway account, approved copy,
`budget-allocation` (message spend and pacing).

## Steps

1. Decide whether SMS is the right channel. Prefer WhatsApp or email
   where the contact opted in there; use SMS for reach to people with no
   WhatsApp opt-in, for time-critical reminders and codes. Done when the
   map states why SMS and not another channel.
2. Hold consent that can be recorded. TDRA's policy accepts any form of
   consent that can be recorded; the record needs date, time, wording
   and identity and must be kept while marketing texts go to the person
   [S20]; our rule: two years more after the last message
   [judgment]. Marketing text needs verified
   consent, no block request on file and retained evidence [S20]. Done
   when the export shows these fields.
3. Do not ask for consent by text yourself. The policy bars an
   advertiser from starting a consent request by text or call, and a
   consent request by the licensee goes once with at most one follow-up
   [S20]. Collect consent on forms, at checkout or in person.
4. Register the sender. Marketing sender names carry the "AD-" prefix
   and message-type labels need pre-approval, both through the
   licensed operator or the gateway [S20]. Done when the sender ID is
   approved on the gateway for the UAE routes.
5. Schedule promotional SMS only between 09:00 and 18:00 UAE time: the
   agency's working rule. A wider window applies only once the client
   confirms it in writing, so the
   shorter window is the safe default [judgment].
   Two clocks collide (the telemarketing window and the SMS window), and
   the compliance pack's electronic marketing file explains why and
   links [compliance](../../compliance/SKILL.md). TDRA's own policy bars
   marketing texts from 21:00 to 07:00 and binds licensees; whether it
   binds advertisers directly is unclear [S20]. Done when the gateway
   schedule enforces the window in the Asia/Dubai time zone.
6. Add an opt-out in every marketing message and honour it at once;
   mechanisms must exist [S20]. Done when a test reply to the opt-out
   keyword suppresses the number in the CRM within the hour.
7. Screen against the Do Not Call register. The compliance pack reads
   the telemarketing rules as covering marketing texts and social-app
   messages as well as calls, and as barring contact with a registered
   number: see its electronic marketing file. Never text a registered
   number. How a client obtains the register's list is not settled; the client
   confirms it in writing. Do not scrape or buy numbers.
8. Keep copy short and clear: sender name, offer, end date, a link on
   the client's own domain (no public shorteners, which filters flag
   [judgment]), the opt-out. Arabic text uses Unicode, so a message
   holds fewer characters per segment: cost it. [judgment]
   Digits: choose the form per
   [digits and bidi](../../uae-market/digits-and-bidi.md).
9. Pass the [pre-send checklist](../checklists/pre-send.md). The client
   releases (release level, LEDGER 4a) every one-off SMS send, and any send
   above 300 recipients [judgment].

## Decision points

- No recorded consent for part of the list: exclude them. Do not "send
  once to ask".
- Premium-rate calls to action are barred in marketing texts [S20].
- Transactional SMS (codes, delivery notices) are not marketing, but
  adding an offer to one turns it into marketing.

## Quality gate

Consent proof, sender ID, hour control, opt-out test, release gate.

## Output

`email-campaign` build sheet for the SMS channel.

## Failure modes

- Gateway sends outside hours because the schedule used the wrong time
  zone: set the zone to Asia/Dubai explicitly.
- Reusing an old event attendee list as consent.
- Reading the regulator's page for a penalty figure: none is given in the pages
  used here; state none and ask the client for their lawyer's answer [S47].

## Effort

One day to register and set up; half a day per send.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
