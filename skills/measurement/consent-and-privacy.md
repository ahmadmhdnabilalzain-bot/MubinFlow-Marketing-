# Consent and privacy limits

Verified: 2026-12-14 (browser, Apple and Meta lines re-read). Law and
browser behaviour change; re-check before
relying on a statement. Legal detail and platform ad policy belong to
the compliance pack: [compliance](../compliance/SKILL.md). This file
covers what the limits mean for measurement.

Use when planning tracking, consent banners, hashing of customer data,
messaging lists, or when numbers fall and consent or browsers may be
the cause.

## Map

- Lines 21-44: where the law sits.
- Lines 45-63: what the banner does to the data.
- Lines 64-100: browser and platform limits.
- Lines 101-117: what to do about the gap.
- Lines 118-129: messaging and email measurement.
- Lines 130-143: what usually goes wrong.

## The law: one home

The law, the regulators and the rules for consent and for marketing
messages are in the compliance pack, not here: see its data protection
file and its electronic marketing file through
[compliance](../compliance/SKILL.md). This pack states no legal position
and no regulator status. What follows is the measurement consequence.

Treat cookie and device identifiers, email addresses and phone numbers
as personal data in the tracking plan [judgment].

What this means for measurement:
1. Record the lawful basis and consent for each identifier collected, and
   for each list used.
2. Keep proof of consent with the contact record: time, source, wording.
3. Send identifiers to an ad platform only where the person's consent
   covers advertising use.
4. Honour opt-outs in tracking audiences and server events at once, never
   later than 24 hours [judgment].
5. Minimise: collect the fields the measurement plan needs.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Consent banners and the data gap

- A UAE visitor opts in before analytics, advertising and recording tags
  load; strictly necessary storage needs no consent. This is our reading,
  not legal advice [judgment].
- Use basic consent mode until the client's lawyer accepts cookieless
  pings in writing; after that advanced mode is allowed [judgment].
- A banner that blocks tags until consent produces missing data for
  declined or ignored visitors. No authoritative figure for the share
  was found; measure your own: compare analytics purchases or leads with
  the order system or CRM over 14 days (see
  [data-quality checklist](data-quality-checklist.md), item 17). The
  gap blends consent loss, blockers and failures.
- Report observed conversions as a floor. Where a platform adds modelled
  conversions, label them as modelled [S78][S79].
- Test the banner every quarter: reject all blocks ad tags; accept
  fires them; changing a choice updates signals. A banner that fires ad
  tags before consent is a compliance risk, not only a data question
  [judgment].
- Consent mode passes the choice to Google tags (four signals) [S76]
  and, in advanced mode, allows modelling from cookieless pings [S77].
  Modelling thresholds are in the [tracking stack](tracking-stack.md);
  small clients usually miss them, so do not expect the gap to be filled.

## Browser and platform limits

- **Safari**: script-written cookies and other script-writable storage
  are deleted after 7 days without user interaction with the site; where
  link decoration from a tracker is detected, script-set cookies on the
  landing page are capped at 24 hours; cookies set by server responses
  detected as cloaked are capped at 7 days [S47][S19500]. Read on
  WebKit's own page 2026-12-14: the 24-hour cap applies to cookies
  created in JavaScript on a landing page reached through link
  decoration, and the 7-day deletion covers IndexedDB, LocalStorage,
  SessionStorage, media keys and service worker data too. Effect: a returning
  buyer after 8 days looks like a new visitor, and the source is lost.
  Server-set first-party cookies on your own domain last longer
  [S81], within the consent given.
- **Chrome**: on 17 October 2025 Google restated that Chrome keeps
  its approach of offering third-party cookie choice and said some
  Privacy Sandbox technologies are being phased out while CHIPS and
  FedCM stay [S19501]. In April 2025 Google had said it would keep its
  approach, add no new standalone third-party cookie prompt, and leave
  the choice in Chrome settings [S48]. Nothing later than 17 October
  2025 was found on 2026-12-14; confirm
  the current state before advising.
- **Firefox**: tracking protection has presets that block some trackers
  and, in the strict preset, strip some query parameters; the Standard
  preset detail was not confirmed [unverified]. Mozilla's support
  pages returned only a bot check on 2026-12-14; search excerpts (not
  page reads) say Strict blocks social trackers, all cross-site
  cookies, tracking content, cryptominers and fingerprinters and
  strips tracking parameters from links.
- **Apple App Tracking Transparency**: when a person chooses not to be
  tracked, the app cannot use the advertising identifier or other
  identifiers such as email for tracking [S49]. Apple defines tracking
  as linking data from your app with other companies' data for
  targeted advertising or measurement, or sharing it with data
  brokers; linking only on the device is not tracking [S19502]. Effect on Meta
  and
  TikTok app-event measurement: fewer matched events; platforms model
  the gap.
- **Apple Mail Privacy Protection**: downloads remote email content in
  the background whether or not the message is opened, and hides the
  IP address [S34]. Open rates are inflated and cannot be used for
  engagement or send-time decisions; see
  [KPIs: cost, revenue and retention](kpi-cost-revenue-retention.md).
- **Ad blockers and in-app browsers**: they remove or strip tags and
  parameters. No authoritative loss figure; the analytics help lists ad
  blockers among causes of direct traffic [S87].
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

Advice only: not a service we sell. The client runs its own lists.

- Keep a clean, consented list; record source and time (see the legal
  frame above). Keep suppression lists permanent.
- Open rate is not a consent-safe or reliable KPI (above). Measure
  click, conversion, unsubscribe and complaint rates; target a spam
  rate under 0.10 percent and never reach 0.30 percent or higher;
  read again from Google's own page on 2026-12-14 [S36][S19503].
- WhatsApp: record opt-in, template category and the free-window rule
  (a free entry point window of up to 7 days opens when you answer a
  click-to-WhatsApp ad enquiry on a phone app, and the first 1,000
  service messages a month per number are free) [S37][S19504].
  Prices are in the pricing pack, not here.

## Failure modes

- A banner launched without tag testing: all ad conversions vanish for
  the opted-out share; a fall in conversions on the launch day is a
  tracking problem first.
- Hashing without consent: hashed email is still personal data
  [judgment]; consent governs it.
- Event parameters containing names or phone numbers in plain text.
- A client's request to "track everyone": explain the law, show the
  modelled and consented alternative, escalate to the account manager if
  they insist.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

- Firefox: Mozilla's support page refused every automated read on
  2026-12-14 (bot check), so no Firefox setting is claimed beyond
  "build for the strictest case" [unverified].
- Advice on browsers: state what is read and dated; Chrome after
  April 2025 and Firefox Standard are not confirmed, so build for the
  strictest case (first-party capture of click ids, server routes)
  [judgment].
- Email metrics under Apple Mail Privacy Protection: judge by clicks
  and conversions, not opens [S34].
- A client who wants opens for send times: decline and offer click
  time; the managing-director agent settles any dispute under the
  standing rules.
