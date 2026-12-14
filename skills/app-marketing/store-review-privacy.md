# Store review, privacy labels and tracking consent

Verified: 2026-12-14.

Use before a release or campaign: what the stores check, what the
privacy forms must say, and when the tracking prompt applies. UAE data
law and consent rules are in [compliance](../compliance/SKILL.md).

## Apple

- **Review Guidelines** govern metadata (2.3.7: no trademark stuffing,
  prices or irrelevant phrases) and push (4.5.3, 4.5.4). [S13]
- **Privacy nutrition labels**: you declare the data your app and its
  third-party partners collect and how it is used, even data collected
  for reasons other than analytics or advertising. [S12]
- **Tracking** in Apple's definition means linking data with
  third-party data for advertising or measurement, or sharing it with
  a data broker. [S12]
- **Privacy manifests and SDK signatures** help declare what
  third-party SDKs do. [S12]
- **App Tracking Transparency**: an app that collects data about
  people and shares it with other companies to track them across apps
  and websites must use the framework and show its prompt, with a
  usage description key in the app. [S19]
- The privacy policy URL is required for iOS apps. [S8]
- AdAttributionKit and SKAdNetwork can run without the ATT prompt.
  [S14]

## Google Play

- Every app with a published, test-track or preloaded build must
  complete the **Data safety** form, including data handled by
  third-party libraries and SDKs; the developer alone is responsible
  for accuracy. [S30]
- Title, icon and developer name carry restrictions (length, no
  emoji, no price or promotion text). [S32]
- Android vitals thresholds affect discoverability. [S31]

## Re-read 2026-12-14 [S14434]

Apple's privacy details page says responses can be updated at any
time without a new build; the tracking test is linking with third-party
data or sharing with a data broker. Google's Data safety page: every
published app and every closed, open or production test track must
complete the form; internal-test-only apps, system services and
private apps are exempt; a privacy policy link is required even when
no data is collected; old artifacts with target SDK below 21 can be
excluded. Review of the form is part of app review.

## Apple label: what may be left out [S20802]
"Collect" means sending data off the device so you or a partner can
reach it longer than serving that one request needs. A data type is
optional to disclose only if all four hold: not used for tracking; not
used for third-party advertising, your own marketing or other
purposes; collected only rarely, outside the app's main function and
by the user's choice; and typed in by the user in a form that shows
their name or account, chosen each time. Data collected on an ongoing
basis after a permission request must be disclosed. A feedback form
unrelated to the app's main purpose can qualify; analytics and
attribution SDK data cannot.

## Alignment routine (before each release)

1. List every SDK in the build (attribution partner, analytics, crash
   reporter, ad SDKs, push).
2. For each, read the vendor's data declaration; compare with the
   Apple label and the Play Data safety form. Done when the three
   agree. [S12][S30]
3. Confirm the consent flow: what loads before consent, what after.
4. Confirm the privacy policy covers marketing use, retention and
   transfer outside the UAE ([compliance](../compliance/SKILL.md)).
5. Store the screenshots of the forms with the date.

## Decision rules

- If the client uses a partner that links device data across apps
  for advertising, the label says "tracking" and the ATT prompt is
  needed. [S12][S19]
- If the client decides not to show ATT, keep the app on aggregate
  methods (AdAttributionKit or SKAdNetwork) and say in the
  measurement plan that user-level iOS paths will not exist. [S14]
- Never copy a competitor's label; labels describe your own data. [S12]

## Review risk list

- Screenshots or text promising what the build lacks. 
- Push consent language missing. [S13]
- Login required before showing anything (reviewers need a demo
  account in the review notes). [judgment]
- Metadata edits that change the product claim for regulated sectors
  (finance, health): get the client's compliance read first.

## Failure modes

- Label says "no data collected" while an SDK collects device data.
- Data safety form not updated after adding an SDK. [S30]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing
- Client with an analytics and an ad SDK: declare each SDK's data on
  both forms. Not a single "no data" answer.
- Client who wants no prompt: aggregate attribution only, and say so
  in the plan [S14].
- Client with a login wall: give the reviewer a demo account in the
  review notes and describe the flow.

## Traps
- Changing the SDK list in a point release and not the label; Apple
  allows label updates without a build, so there is no excuse.
- Treating "tracking" as only advertising: sharing with a data broker
  counts [S12].
- Declaring collection by a partner as "not collected" because the
  server, not the app, receives it; the declaration covers partners.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S13] [S12]
[S19] [S8] [S14] [S30] [S32] [S31] [S14434] [S20802].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
