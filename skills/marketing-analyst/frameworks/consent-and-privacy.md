# Framework: consent and browser privacy effects on numbers

Verified: 2026-12-06.

## When to use
Numbers fall or flatten after a banner, site or browser change; or a
client asks why analytics shows fewer users than ad platforms.

## What changes the data
- **Consent banner.** Under Consent Mode, tags run with four signals:
  `ad_storage`, `analytics_storage`, `ad_user_data` and
  `ad_personalization`, each granted or denied; the last two were added
  in November 2023 [S24].
  Denied analytics consent reduces observed users and sessions.
- **Modelling.** GA4 models behaviour for denied users only when
  consent mode is on every page and the property has at least 1,000
  events a day with analytics storage denied for 7 days, and at least
  1,000 daily users with it granted on 7 of the last 28 days [S25].
  Small UAE accounts often fall short, so assume no modelling.
- **Safari and iOS.** Script-set storage expires after 7 days without
  user interaction, and after 24 hours when the visit came through a
  link with a tracker's decoration; cloaked CNAME cookies are capped at
  7 days [S134]. Returning-visitor and cohort counts understate.
- **Chrome.** Google said on 17 October 2025 that it keeps the current
  user-choice approach to third-party cookies and retired several
  Privacy Sandbox technologies [S136]. Do not plan on cookie loss
  dates; plan on consent and Safari loss.
- **Apple Mail.** Mail Privacy Protection downloads remote content in
  the background, so open rates are unreliable [S132]. Report clicks
  and downstream outcomes, not opens.
- **App tracking.** On iOS, apps need user permission to track; opt-out
  removes the advertising identifier [unverified]. App install
  attribution runs on aggregated or modelled paths.

## Detecting a consent effect
1. Find the date of the banner or CMP change from the change log.
2. Compare sessions, ad clicks and the ratio sessions per click for four
   weeks either side. A step down in the ratio on that date, with
   clicks flat, is the signature.
3. Segment by browser. Safari and in-app browsers fall first; Chrome
   desktop least.
4. Compare with a consent-independent anchor (orders, CRM leads). If the
   anchor did not drop, the business did not drop; the measurement did.
5. Check that no tag loads before a yes (basic mode, our default;
   advanced only with the client's lawyer accepting the cookieless
   pings in writing) and that the banner does not block the whole page
   on mobile.

## What to do
- Report the ratio break with its date and restate trend lines in
  two segments. Never splice them.
- Shift the primary KPI toward server-side or CRM outcomes, imported
  with Measurement Protocol where consent allows [S22].
- Recover ad-platform signal with enhanced conversions, which send
  hashed first-party data such as email [S119]. This needs a lawful
  basis and consent text from the client; refer to the
  [compliance](../../compliance/SKILL.md) pack and the Account Manager.
- Ask the Conversion Specialist (via the Performance Lead) to test banner
  design; opt-in rate is a measurable KPI. A 10 to 20 point swing in
  opt-in moves reported users by the same share `[judgment]`.

## UAE note
UAE personal data law (Federal Decree-Law 45 of 2021) covers consent
and rights; its current status, as at 25 November 2026, is in the
[compliance](../../compliance/SKILL.md) pack (data protection file).
Free zones have their own regimes (ADGM) [S44]. Ask
the client's counsel what consent text applies; the analyst does not
decide.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Worked mini-example
Sahaab's GA4 sessions fall 22% the week the banner changed; ad clicks
are flat; bookings are flat. Sessions per click fell from 0.82 to 0.64
with the Safari share of drop at 71%. Verdict: measurement loss, not
demand loss. Action: annotate, restate the trend from that date, base
the CPA on CRM bookings.

## Re-read 2026-12-14: consent mode and the UAE portal [S14106][S14107]
- **Basic versus advanced.** In Google's help page, a site that loads
  Google tags in all cases sends cookieless pings when consent is
  denied; Analytics then uses them for behavioural and conversion
  modelling. A site that blocks Google tags until the user consents
  gets no modelled data to fill the gap [S14106]. So the choice of
  implementation is a measurement decision as much as a legal one.
- Events without device or user identifiers still go; fields the
  advertiser sets, such as user ID and custom dimensions, are sent
  normally [S14106]. Check with the client's adviser what that means
  for their consent text before choosing advanced mode.
- When tags are blocked, Ads conversion modelling falls back to a
  general model built from high-level variables such as browser, key
  event type and time of day [S14106].
- **UAE portal.** The government portal describes Federal Decree-Law
  45 of 2021 as the personal data protection law, in force from 2
  January 2022, which sets consent as the general basis for
  processing with listed exceptions, gives owners rights to correct
  and to restrict processing, and sets rules for cross-border
  transfer; the UAE Data Office is named as the federal regulator
  [S14107]. The analyst reports the measurement effect and who
  decides; the client's adviser confirms what the law asks of them.

## Decision rules
1. **Basic is the default.** No tag loads before a yes until the
   client's lawyer accepts the cookieless pings in writing; then
   advanced is allowed and suits a high-traffic site. Visitors must
   agree before analytics, advertising and recording tags.
2. **Check modelling eligibility before promising it.** Use the
   threshold in the first section (1,000 events a day denied for 7
   days and 1,000 daily users granted on 7 of 28 days) and assume no
   modelling below it.
3. **Never splice trends** across the banner date; report two
   segments and the ratio break.
4. **Anchor on a consent-free outcome** (orders, CRM leads, calls) for
   any budget decision made in the weeks after a banner change.
5. **Opt-in rate is a metric.** Report it weekly while the banner is
   new, split by language and device.

## Traps
- Calling the fall "traffic loss" before the sessions-per-click ratio
  is checked.
- Turning on advanced mode and telling the client it "recovers" all
  data: modelling fills gaps with estimates, and only above the
  threshold.
- A Safari-heavy audience (iOS) read as a general decline; segment by
  browser first.
- Putting any personal data from a consent log into the report; counts
  only ([personal data](personal-data-reports.md)).

## Choosing
- Basic consent mode: fits a client with a strict reading of consent,
  a small account that would not reach modelling anyway, or a regulated
  sector; costs observed data.
- Advanced consent mode: fits a high-traffic site whose lawyer
  accepted the pings in writing; never without that.
- Server-side or CRM outcomes: fit any client for the primary KPI;
  they do not replace the site data for path questions.
- Enhanced conversions: fit paid search and shopping with a lawful
  basis and consent text; not for a client who cannot show one.
Choose by consent text, volume and sector, then record the choice and
its date in the measurement plan.

Sources: [S22], [S24], [S25], [S134], [S14106], [S14107].
