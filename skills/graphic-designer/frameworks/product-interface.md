# Product interface in design: screens, labels, figures, frames

Verified: 2026-12-06

## When to use

Use when a design shows a product's screen: an app, a website, a
booking page, a dashboard, a store checkout. Skip it for abstract
"app-like" backgrounds that no one will read as the real product; if
anyone could take the picture as the product, this file applies. The
screen recording and demonstration video are `video-production` and
`video-editing` work; callouts and comparison graphics are in the
callouts framework.

## The rule

A design must never show a function, workflow, integration or result
the real product does not have. A screen in an ad is a claim about the
product, so it carries the same duty as a written claim
(`compliance`).

## Method

1. Get the approved screens. Ask the client (through the Creative
   Director) for a screen set marked approved, with the product version
   and the date of capture. Done when each screen has a version and a
   date; no version, no use.
2. Capture or request at the right size: at least 2x the display
   size, as PNG (formats framework). Do not scale up a small capture.
3. Clean the capture:
   - no real customer names, e-mail addresses, phone numbers, order
     numbers, tokens, API keys, internal records, notification
     banners or browser tabs;
   - where the screen is behind a sign-in, ask the client to capture it
     on their own account with fictional data; we never hold its login
     (5by). Never edit a real customer's screen to look fictional,
     because a missed field is a data leak (`compliance`);
   - check every frame at 200%, and again after export.
4. Keep labels and figures exact. Copy each label, price, count and
   date from the live screen, not from memory. If the design needs a
   shorter label, take short copy from the approved brief; do not
   re-type the interface and call it the screen.
5. Rebuild only what you must. A redrawn screen is allowed to fix
   legibility or to create an empty-state demo, if it matches the live
   product in layout, labels and behaviour and the client approves it.
   A rebuilt screen that shows a feature that does not exist fails.
6. Choose crop and zoom to the claim. Crop to the part that proves the
   one message. A crop that hides a limit (a "pro plan only" badge, a
   "coming soon" label) misleads: keep it, or choose another screen.
7. Fit the screen to the placement, not the frame to the screen: on a
   9:16 story, a phone mock-up shrinks the interface below legible
   size. Use a full-bleed crop with the platform overlay zones
   cleared (zones: `platform-specs`).
8. Check against the live product on the day of export. Features
   change; a stale screenshot is a false claim. Record the check in
   the deliverable.

## Device frames

- Use the platform owner's official frame where one is published.
  Apple publishes product bezels with its design resources and tells
  marketers to review its Marketing Resources and Identity Guidelines
  before use [S65]. Read the terms on the download; their wording on
  other uses was not read [unverified].
- A frame must match the product's device: an iPhone frame around an
  Android-only app is a small false statement.
- Use a frame when the device matters to the message (a mobile-first
  app). Skip it when the screen alone is clear; frames cost pixels.
- Keep the frame's own corners and notch from covering any content; no
  text or callout runs under the frame's cut-outs.
- Frames and brand: the frame is the device owner's, so keep it plain.
  Do not recolour it, tilt it beyond what the owner allows, or mask it
  into the brand shape.
- App store listings: screenshots come from the app's own UI [S64];
  the first one to three show in search results where no preview video
  plays [S64]. Google Play lets the owner add a feature graphic,
  screenshots and videos, and grants Google a licence to reuse them in
  promotion [S66]; so treat every store asset as public and approved.
  Sizes are in `platform-specs`.

## Dark mode, language, region

- Show the mode the audience uses most; if the product supports dark
  mode, include one dark screen when the platform allows several [S64].
- A UAE audience may use the Arabic interface: capture the Arabic
  screen, mirrored by the product's own layout, not by flipping the
  English one (bilingual playbook).
- Show the dirham and Western digits only if the live product does.

## Worked mini-example

Rimal Roastery (fictional) wants a story ad for its subscription
screen. The designer asks for the approved capture: version 3.2 of the
store, dated 2026-12-01, the client's own screen with a fictional name. Capture
at 1170 x 2532. A banner "Pause any time" is visible on the live
screen and stays in the crop, because the offer depends on it. The
design uses full-bleed crop (no frame) with the top 14 per cent and
bottom 35 per cent left clear for the story overlays, and one callout on "Skip a
delivery" (callouts framework). Check on export day: the live screen
still says "Skip a delivery"; recorded with date.

## Failure modes

- A real customer's name left in the corner of a dashboard.
- A rebuilt screen with a polished feature still on the roadmap.
- A frame of the wrong device.
- A shorter label that says something the product does not.
- A screenshot from an old version that shows a price no longer valid.

## If results are bad, check first

Compare the design with the live product side by side at 100%. Any
difference in label, figure or feature is a defect; fix it before
touching style.

## Choosing

- A real screen of the live product: use it, dated. Not a
  re-imagined screen that shows more than the product does.
- A product in design: label it as a mock-up. Not a shipping claim.
- Abstract app background: fine if nobody reads it as the product.
- A screen with personal data: invent data or use consented
  examples. Not a real customer's record.
- Near alternative: a short screen recording from `video-editing`; it
  costs file weight but shows the real flow.

## Traps

- A screen cropped so a missing step looks absent from the flow.
- A screenshot of an old version after a redesign.
- A phone frame that is the wrong shape for the target platform.
