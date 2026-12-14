# Deep links and deferred deep links

Verified: 2026-12-14.

Use when an ad, email, QR code, push message or store page must open a
specific screen of the app, or when a link opens the wrong place.

## The link types

- **Universal links (iOS)**: ordinary https links that open the app if
  installed and the website otherwise. The app and site are tied by a
  file only the site owner can host. [S20]
- **Android app links and deep links**: Android has two kinds of
  linking; deep links use intents and can take custom URIs, and app
  links are verified https links. [S33]
- **Custom URL schemes**: work without a website but show a prompt or
  fail when the app is absent; use only inside the app or as a
  fallback. [judgment]
- **Deferred deep link**: the person has no app yet; the link goes to
  the store, then the app opens on the right screen after install.
  Matching uses a store hand-off or device signals; accuracy differs
  by partner and by OS. [judgment]
- Meta does not support deferred deep linking for new iOS 14 and later
  SKAdNetwork campaigns, so a deferred route needs another way
  (partner link, or a custom product page deep link). [S36][S2]
- Apple custom product pages accept an app deep link that opens when
  the person taps Open (iOS 18 and later); use a universal link and no
  shortener. [S2]
- AdAttributionKit can pass a reengagement URL that opens only if it
  is a registered universal link; it adds the parameter
  `AdAttributionKitReengagementOpen` and strips known tracking
  parameters. [S15]

## Re-read 2026-12-14 [S14437]

Apple's page on linking to your content still ties the app and the
site by an association file hosted on the domain; Android's page
separates deep links (any intent URI) from verified app links (https).
Meta's SKAdNetwork page still says deferred deep linking is not
available for new iOS 14 and later campaigns.

## Build checklist

1. Host the association files on the real domain, no redirect, over
   https. [S20] Apple: one apple-app-site-association file and one
   entitlement per subdomain; Apple's CDN fetches it within 24 hours
   and devices recheck about weekly, so a fix is not instant. [S20000]
   Android: assetlinks.json under /.well-known with autoVerify in the
   manifest; wait 20 seconds before testing; on Android 15 and higher
   a change takes up to seven days, on 14 and lower it lands only at
   install or update. [S20001] On Android 11 and lower every host in
   the manifest must verify or the app is not the default. [S20001]
2. Write one route table: link path to screen, with a web fallback for
   every path. Done when each path has an owner and a test link.
   [judgment]
3. Test five cases: app installed, app not installed, in the
   Instagram or Facebook in-app browser, email client, and a QR scan.
   [judgment]
4. Preserve campaign parameters through the install: partner link,
   not a hand-built URL. [judgment]
5. Test paste in Notes and a cold start, as Apple suggests for the
   custom product page link. [S2]

## Decision rules

- Every ad destination that can open the app gets a deep link; the
  home screen is the fallback, never the plan. [judgment]
- Where the link fails, send the user to the web page for the same
  content, not to a blank store page. [judgment]
- UAE note: many users open links inside WhatsApp, Instagram and
  Telegram in-app browsers where universal links often do not
  trigger. Test there; add an "Open in app" button on the web
  fallback. [judgment]

## Failure modes

- A redirect before the association file (URL shortener, tracking
  hop). [S2][S20]
- Link opens the app but not the offer screen after a fresh install
  (deferred route not wired).
- Link parameters lost, so the partner records organic. 

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing
- Campaign to a product screen with the app installed by most users:
  universal link or app link. Not a custom scheme; it fails when
  the app is absent.
- Acquisition campaign: partner link with deferred deep link, tested
  on a clean device. Not a Meta iOS 14 SKAdNetwork campaign if
  deferred routing is a must.
- WhatsApp or Instagram traffic: link to a web page with an "Open in
  app" button; do not rely on automatic opening in an in-app browser.
- QR on print: one short stable URL that redirects after the
  association file has been fetched; not a link to a shortener that
  swaps the path.

## Traps
- A test on one phone passes; Android OEM browsers and Samsung's
  default can differ. Test two.
- An association file cached by the OS: a fix may need a reinstall
  to see.

## Read log 2026-12-14
Pages cited here were fetched again on 2026-12-14 and the figures checked
against the page text by script, with every mismatch read by hand: [S20] [S33]
[S36] [S2] [S15] [S14437].
Items tagged [judgment] are the pack's own methods; the vendor settings they
rest on are the ones cited in the section above them.
