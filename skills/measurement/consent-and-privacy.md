# Consent and privacy limits

Verified: 2026-12-06. Law and browser behaviour change; re-check before
relying on a statement. Legal detail and platform ad policy belong to
the compliance pack: [compliance](../compliance/SKILL.md). This file
covers what the limits mean for measurement.

Use when planning tracking, consent banners, hashing of customer data,
messaging lists, or when numbers fall and consent or browsers may be
the cause.

## The legal frame in brief (UAE)

- The federal personal data protection law (Federal Decree-Law 45 of
  2021) generally bars processing personal data without the data owner's
  consent, with listed exceptions such as performing a contract and
  legal claims. It covers processing by electronic means in or outside
  the UAE, and took effect on 2 January 2022 [S42][S43].
- Personal data includes names, voice, images, identity numbers, online
  identifiers and location [S43]. Treat cookie and device identifiers,
  email and phone numbers as personal data in the tracking plan
  [judgment].
- Rights named include access, correction, restriction, objection
  (including to direct marketing) and protection from solely automated
  decisions [S43].
- The UAE Data Office is named as the federal data regulator [S42].
  Executive regulations had not been published as of the sources read
  (a law-firm guide dated January 2025; a later guide reported the same)
  [S43]; a federal authority for AI and data was announced in June 2026
  and may absorb the Data Office [unverified: snippet only]. Check the
  current position with the compliance pack before advising.
- Free zones keep their own regimes: the DIFC and ADGM have separate data
  protection laws [S43]. A client in a free zone (Tharwa is in one) may be
  under that regime for its own processing.
- Electronic marketing messages: the telecom regulator's policy on
  unsolicited electronic communications requires opt-in consent unless
  an annex says otherwise, consent that is clear, transparent and
  recordable, and an unsubscribe route in every marketing message
  [S44]. Consent obtained through silence is not valid [S44]. The mobile
  annex bars marketing text messages between 9 pm and 7 am and expects
  consent evidence on request [unverified]. These policies bind licensees
  (operators); whether they bind an advertiser sending its own email was
  not clear from the text [unverified]. Treat them as the standard to
  meet and confirm with counsel. No regulator text on WhatsApp marketing
  was found [unverified].

What this means for measurement:
1. Record the lawful basis and consent for each identifier collected, and
   for each list used.
2. Keep proof of consent with the contact record: time, source, wording.
3. Send identifiers to an ad platform only where the person's consent
   covers advertising use.
4. Honour opt-outs in tracking audiences and server events within a day
   [judgment].
5. Minimise: collect the fields the measurement plan needs.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.

## Consent banners and the data gap

- A banner that blocks tags until consent produces missing data for
  declined or ignored visitors. No authoritative figure for the share
  was found; measure your own: compare analytics purchases or leads with
  the order system or CRM over 14 days (see
  [data-quality checklist](data-quality-checklist.md), item 17). The
  gap blends consent loss, blockers and failures.
- Report observed conversions as a floor. Where a platform adds modelled
  conversions, label them as modelled [S78].
- Test the banner every quarter: reject all blocks ad tags; accept
  fires them; changing a choice updates signals. A banner that fires ad
  tags before consent is a compliance risk, not only a data question
  [judgment].
- Consent mode passes the choice to Google tags (four signals) [S77]
  and, in advanced mode, allows modelling from cookieless pings [S77].
  Modelling thresholds are in the [tracking stack](tracking-stack.md);
  small clients usually miss them, so do not expect the gap to be filled.

## Browser and platform limits

- **Safari**: script-written cookies and other script-writable storage
  are deleted after 7 days without user interaction with the site; where
  link decoration from a tracker is detected, script-set cookies on the
  landing page are capped at 24 hours; cookies set by server responses
  detected as cloaked are capped at 7 days [unverified]. Effect: a returning
  buyer after 8 days looks like a new visitor, and the source is lost.
  Server-set first-party cookies on your own domain last longer
  [S81], within the consent given.
- **Chrome**: in April 2025 Google said it would keep its approach, add no
  new standalone third-party cookie prompt, and leave the choice in
  Chrome settings; some Privacy Sandbox technologies are being phased
  out [unverified]. I found no later Google statement; confirm the current
  state before advising [unverified for after April 2025].
- **Firefox**: tracking protection has presets that block some trackers
  and, in the strict preset, strip some query parameters; the Standard
  preset detail was not confirmed [unverified].
- **Apple App Tracking Transparency**: when a person chooses not to be
  tracked, the app cannot use the advertising identifier or other
  identifiers such as email for tracking [unverified]. Effect on Meta and
  TikTok app-event measurement: fewer matched events; platforms model
  the gap.
- **Apple Mail Privacy Protection**: downloads remote email content in
  the background whether or not the message is opened, and hides the
  IP address [S34]. Open rates are inflated and cannot be used for
  engagement or send-time decisions; see
  [KPIs: cost, revenue and retention](kpi-cost-revenue-retention.md).
- **Ad blockers and in-app browsers**: they remove or strip tags and
  parameters. No authoritative loss figure; the analytics help lists ad
  blockers among causes of direct traffic [unverified].
- **Parameter stripping**: some privacy features remove click
  identifiers from links; the exact behaviour of Apple's link
  protections was not confirmed on an Apple page [unverified]. Mitigation:
  capture click ids on the landing page into a first-party cookie at
  once and store them with the lead.

## What to do about it

1. Server-side events and first-party cookies on your own domain (see
   [server-side events](server-side-and-dedup.md)) for events the person
   consented to.
2. Capture click ids and consented, hashed customer fields at the form,
   store with the lead, and import offline outcomes
   ([tracking stack](tracking-stack.md)).
3. Reconcile to business records monthly; treat analytics as a sample
   of behaviour and the records as the total.
4. Use incrementality tests for budget decisions rather than
   user-level attribution (see [incrementality](incrementality.md)).
5. Add self-reported source to forms ([attribution](attribution.md)).
6. Do not try to defeat a person's choice: no fingerprinting, no hiding
   identifiers from the consent tool, no sending identifiers of people
   who declined [judgment].

## Messaging and email measurement

- Keep a clean, consented list; record source and time (see the legal
  frame above). Keep suppression lists permanent.
- Open rate is not a consent-safe or reliable KPI (above). Measure
  click, conversion, unsubscribe and complaint rates; keep complaints
  below 0.30 percent of delivered mail and aim for under 0.10 percent
  [S36].
- WhatsApp: record opt-in, template category and the free-window rule
  (a 7-day free service window opens after a click-to-WhatsApp ad entry)
  [S37].

## Failure modes

- A banner released without tag testing: all ad conversions vanish for
  the opted-out share; a fall in conversions on the launch day is a
  tracking problem first.
- Hashing without consent: hashed email is still personal data
  [judgment]; consent governs it.
- Event parameters containing names or phone numbers in plain text.
- A client's request to "track everyone": explain the law, show the
  modelled and consented alternative, escalate to the account manager if
  they insist.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
