# Deep links and deferred deep links

Verified: 2026-12-10.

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

## Build checklist

1. Host the association files on the real domain, no redirect, over
   https. [S20]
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
