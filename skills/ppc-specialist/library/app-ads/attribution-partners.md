# Attribution partners, fraud and data checks

Verified: 2026-12-14.

Use when choosing, briefing or auditing a mobile measurement partner
(MMP: AppsFlyer, Adjust, Branch, Singular, Kochava and similar), or
when its numbers and the ad platform's disagree.

## What the partner does

- It sits in the app as an SDK, receives install, open and event data,
  matches installs to ads, and sends postbacks to ad networks. [S41116]
- For iOS paid media it reads the Apple postbacks and maps
  conversion values ([skan-adattributionkit](skan-adattributionkit.md)).
- It can detect uninstalls: Adjust sends silent Firebase Cloud
  Messaging messages to the app's push token, and AppsFlyer sends a
  daily request through FCM and the Apple Push Notification service,
  which deliver a silent push to check whether the app is still
  installed. [S41116][S41117]
- Uninstall counts are late: an iOS uninstall may show days after it
  happened. [S41117]

## The vendor pages could not be read

Re-tried 2026-12-14: AppsFlyer's developer uninstall page and Adjust's
uninstall page loaded and match the text above [S14438]; the AppsFlyer
support centre, Adjust SDK index and Branch help returned empty or
near-empty text. The paragraph below still holds for those.


At the time of checking, the help pages of AppsFlyer, Adjust (the
conversion value pages), Branch, Singular and Kochava answered 403,
empty or a bot wall. Only the two uninstall pages above were read.
Anything about a vendor's dashboards, prices or tiers is
[unverified]; read the vendor's own page and quote its date.

## Selecting a partner (judgment)

1. Check support for the networks the client will use (Meta, Google,
   Apple Ads, TikTok, Snap) and for AdAttributionKit and SKAdNetwork.
2. Check deep link and deferred deep link support
   ([deep-links](index.md)).
3. Check data export (raw logs, API) so the client can leave. 
4. Check cost at the client's event volume: partners charge by
   attributed installs or events, so a delivery app with many events
   can pay far more than a utility app. [judgment]
5. Check where data is stored and the consent controls
   ([compliance](../../../compliance/SKILL.md) data protection file).

## Event plan

Write the event list before the SDK goes in: install, first open,
registration, first key action, purchase, subscription start, plus
the churn signals. Name events once, in the shape the
[measurement](../../../measurement/SKILL.md) event taxonomy uses. Keep paid
optimisation events few; read the platform's current limit before
setting them, as the Meta page read gives no event count. [S41115][judgment]

## Reconciliation routine (monthly)

1. Compare installs: store console, partner, each ad platform.
2. Expect partner below ad platforms (view-through, windows differ) and
   store above partner (organic, untracked). [judgment]
3. If partner installs are more than about 15 per cent below the store
   total for organic-heavy apps, check the SDK version, consent
   gating and a missing event. [judgment]
4. Record the gap each month; investigate when it moves by more than
   5 points. [judgment]

## Fraud checks (judgment)

- Click-to-install time under 10 seconds in volume (injection).
- A publisher with high installs and near-zero day-1 retention.
- Installs from a country the client does not target.
- Use the partner's fraud tool but audit it quarterly against
  retention by source.

## Failure modes

- Two SDKs both asking for tracking consent; one gated, one not.
- Event names that differ between iOS and Android, so cohorts split.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Advanced methods
1. **Three-way reconciliation table.** Per source and week: ad
   platform installs, partner installs, store first-time downloads.
   Add a column "partner / platform" and chart it; a drifting ratio
   flags a window, SDK or consent change before cost does
   [judgment].
2. **Event cap planning.** List events the ad platforms can optimise
   and map each to a funnel step;
   keep a fixed set so history stays comparable.
3. **Fraud triage.** Weekly: for each source, click-to-install time
   distribution, day-1 retention, country mix; block a source only
   after a retention comparison with the organic cohort [judgment].
4. **Exit test.** Before signing, export one week of raw data and
   load it elsewhere; if it cannot be done, the partner locks the
   client in [judgment].

## Choosing
- Small client, two channels, mostly Android: the free tiers of the
  ad platforms and the store consoles, plus a light analytics SDK.
  Not a full partner; cost per event outruns the benefit.
- Delivery app with many events: a partner priced per attributed
  install, not per event.
- Many networks and iOS spend: a partner with AdAttributionKit and
  SKAdNetwork support and a documented conversion value editor.
- Data must stay in-country or under a DPA: ask where data is
  stored first [judgment].

## Traps
- A vendor's marketing page quoted as a limit; read the developer
  documentation and note the date.
- Uninstall counts compared by day; they lag by days.
- Changing the SDK in a release without a parallel run; run old and
  new for two weeks and compare.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S41116]
[S41117]
[S14438] [S41115].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
