# Interface and app walkthrough animation

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read when animating a walkthrough of an app, a site or a dashboard:
the cursor, taps, typing, scrolling, zooms and the moves between
screens. Device frames and screen replacement are in
[device-frames.md](device-frames.md). Capturing real software is
[video-production](../video-production/SKILL.md)'s work (its
`software-demos.md`: demo data brief, capture plan, product accuracy);
this file covers what the animation may show and how it moves. The
still version of a product screen is the graphic designer's
`product-interface` framework: stills there, motion here.

Fits: animating a walkthrough of an app, a site or a dashboard: cursor, taps,
typing, scrolling, zooms and moves between screens.

Not for: device frames (device-frames.md) or capturing real software (video-
production `software-demos.md`).

## Truth rules for screens

1. **Labels and figures exact.** Every button label, menu item, price,
   percentage and date on a screen is the product's own, or the
   approved copy. Check against the source word for word.
2. **Demo data only.** Names, companies, numbers, invoices and chats
   are invented for the piece. A fixture business may appear as a
   brand; no real client, customer, staff member or number.
3. **Nothing secret or personal on screen, in any frame.** That means
   keys, tokens, passwords, session addresses, card and account
   numbers, national identity numbers, phone numbers, email addresses,
   addresses and real faces in avatars. Remove it at the source:
   recapture with demo data (in a film, never rebuild). A blur or box laid
   over a secret in a render is only acceptable when the flattened
   file contains no readable pixels there, which the agent verifies on
   sampled frames; a blind model viewer checks every frame of a capture that
   once held live data (`held for machine check`). A secret that survives
   in any frame fails the piece whatever else is right.
4. **Stay true to the product.** A rebuilt screen has the same
   layout, labels, order, icons and colours as the live one. It may
   not show a feature, state or speed the product does not have. A
   screen of an unreleased feature is marked "illustrative" on
   screen for the whole time it shows, and the claim in the copy is
   checked by compliance.
5. **Speed.** Do not cut out waiting if the piece is about speed. A
   cut or fast-forward of a loading step is labelled ("sped up")
   when the copy says "instant", "in seconds" or any time.

## Capture or rebuild

- **Capture** is true to the product but carries every pixel of the
  live session; use only demo accounts. Zoom is limited by the
  capture's resolution: capture at the density of the device.
- In a film, app screens are the client's own recording or capture (5bd),
  never rebuilt; the rebuild below is for interfaces that are not a film.
- **Rebuild in code** (vector screens, real fonts) stays sharp at any
  zoom, changes by prop (names, figures, language), and is the
  default for any zoom over 1.5 times. It carries the burden of staying
  true: write a parity list of every label and icon and compare
  it with the live product by screenshot diff (`held for machine check`).
- Mixed: capture for the one hero moment, rebuild the rest.

## The cursor

- A cursor is 28 to 36 px high on a canvas 1080 pixels wide (scale by
  width over 1080) so it reads on a phone. Use neutral cursor art, not a
  system artwork.
- Path: a curve, not a straight line; offset the control point 8 to 12
  per cent of the path length from the straight line (the arc
  principle). Seeded: a deterministic offset per move, never random at
  render time ([in-code.md](in-code.md)) [S8].
- Duration in frames at 30 fps: `clamp(12 + distance / 30, 12, 36)`.
  Curve: standard (ease in and out). [judgment]
- Hover 6 frames on the target before the press; the press is
  scale 100 to 85 per cent in 3 frames and back in 3; the ripple is
  12 frames, radius 24 to 40 px, opacity 40 to 0.
- A click lands on the centre of the target within 6 px, from the
  spec's target box. Check at the click frame.
- Touch: a finger dot of 44 to 56 px at 40 per cent opacity, scale
  80 to 120 per cent over 9 frames, no pointer arrow.

## Typing and scroll

- Typing: one character every 2 to 3 frames (10 to 15 per second);
  a jitter of plus or minus 1 frame from a seeded generator; the
  caret blinks 15 frames on and 15 off while idle. Text is demo
  data. Arabic input fills right to left, joined as the font shapes
  it; the machine Arabic check and the reader panel confirm.
- Scroll: ease out, 24 to 48 frames; at most 1.5 screens per scroll;
  the target comes to rest and holds for the reading time. Do not
  read during a scroll.
- Lists and tables that grow: items enter with the stagger rules in
  [choreography.md](choreography.md).

## Zoom and framing

- Zoom 1 to 1.6 or 2.2 times over 18 to 24 frames on the standard
  curve, anchored on the target's centre, not the frame's.
- Hold the zoomed state for the reading time of the text inside it,
  then return in 12 frames, or cut to the next framing.
- UI text the viewer must read is at least 32 px high on the final
  canvas 1080 pixels wide (scale by width over 1080); if it is not,
  zoom or call it out. [judgment]
- Never zoom into a region that the capture rendered below 100 per
  cent of its pixels.

## Moves between screens

Use the product's own navigation: a push is a slide of 9 to 15
frames, a modal a rise and fade, a tab a crossfade of 6 frames.
Keep to what the product does: motion that is accurate and realistic
helps people understand how something works, and feedback that does
not match the interface disorients them [S20]. Brief feedback
animations are 100 to 200 ms; a long one is a delay [S21]. Do
not add flourishes to everyday interactions that the product itself
does without [S20].

## Notifications and toasts

In 9 frames from the edge it belongs to, hold the reading time,
out in 6. Never on top of the element being demonstrated.

## Checks

From code measures and the watching note (one at every state, plus first and
last), and
the spec:

1. Every label equals the parity list.
2. No secret or personal string (the agent reads the text it can see
   in each sampled frame; a blind model viewer checks the capture).
3. Click point within 6 px of the target centre at each click frame.
4. Hold on every state at least its reading time.
5. Zoom factor times crop width at most the source width.
6. Cursor path and tap feel: `viewer-or-check`.

## Worked mini-example

Tharwa Advisory portal, 16:9, 30 fps, rebuilt. Demo company "Sample
Trading LLC", invoice "INV-1001", amount "AED 12,400.00". Cursor from
(1480, 820) to the Submit button at (760, 540): distance 772 px, so 12
+ 26 = 38, capped at 36 frames, arc offset 10 per cent. Hover 6, press 6, ripple
12. Then a push to the confirmation screen, 12 frames, hold 54.

## Failure modes

- A real name or number visible for even one frame.
- A cursor that teleports (under 6 frames over a long path).
- A button label the product does not use.
- Zoom into a soft capture.
- Demo text that is longer than the live field allows, so it clips in
  the real product.

## Choosing

- Capture or rebuild: capture for one hero moment that proves the real
  product; outside a film, rebuild for anything zoomed over 1.5 times, any
  piece that
  will exist in several languages, and any screen whose live data
  cannot be made safe. Mixed pieces rebuild everything but the hero.
- Cursor or finger: a cursor for a desktop product and a dashboard; a
  finger dot for a phone app. Never show a cursor on a phone screen.
- Real speed or sped up: real speed when the claim is speed; a
  labelled fast-forward when the wait is not the point.
- Zoom or call-out: zoom when the target text is under 32 px on the
  final canvas; a call-out 
  ([callouts-and-highlights.md](callouts-and-highlights.md)) when the context
  around the target
  matters and a zoom would hide it.
- Walkthrough in a video or an embedded live demo: a video fits a
  social or advert cut with a fixed story; an embedded page
  (autoplay muted) fits a product page, and then needs a pause control
  if it runs over five seconds beside other content [S16009].
- Scroll within a screen: one scroll per beat and 1.5 screens at most;
  more than that, cut to a new framing.

Traps: a cursor path that is a straight line at constant speed; a click
that lands on the wrong pixel of a rebuilt screen; a demo name that is
a real person; a "sped up" label missing when the copy says "instant".
