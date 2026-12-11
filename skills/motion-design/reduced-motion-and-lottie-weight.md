# Reduced motion and Lottie weight: the rule to point to

Verified: 2026-12-10

Read when motion goes on a web page or app screen, or a designer
hands over a Lottie or Rive file. Other packs point here instead of
stating their own rule.

## The reduced-motion rule

- Browsers expose the person's setting as the CSS media feature
  `prefers-reduced-motion` (`reduce` or `no-preference`) [S26].
  Operating systems offer "reduce motion" under accessibility
  settings; the feature reads it.
- WCAG 2.2 criterion 2.3.3 (Level AAA) asks that motion animation
  triggered by interaction can be disabled, unless essential [S23].
  Criterion 2.2.2 (Level A) asks for a way to pause, stop or hide
  anything that moves automatically, lasts over five seconds and
  sits beside other content [S24]. Both are read from the W3C
  pages; the level a client must meet is the client's and its
  counsel's call. Nothing here says a page meets WCAG.
- Spec the reduced variant for every piece, in the motion
  specification: no travel over 8 px, no parallax, no zoom, no
  loop; entrances become a 6-frame fade; a progress or loading
  cue keeps a non-motion form [judgment].
- Reduce, do not remove: the content and the order stay, so the
  message survives. Never swap motion for a flashing cue; stay
  under three flashes in any second [S22].
- Build rule for code: write the calm version as the default and
  add motion inside `@media (prefers-reduced-motion: no-preference)`;
  a Lottie or Rive player checks the query and shows the last
  frame or a poster when it reads `reduce` [judgment].
- Test: switch the OS setting on, reload, and screenshot each
  state. Done when no element moves and every message is still
  readable. The viewer tools (`packages/viewer-frames`) run the pass on
  rendered states; a real-device pass is not claimed.

## Lottie and Rive weight budget

These are judgment numbers for a UAE mobile audience on shared
or capped data; confirm with the web developer's performance
budget [judgment].

- Lottie JSON for a hero or loader: 100 KB or less after
  minify; an icon or button animation 30 KB or less; above
  250 KB, move it to video or a sprite sheet and keep the
  poster as the first paint.
- dotLottie (zipped container) usually saves a large share of
  the JSON size; measure both and ship the smaller [unverified].
- Layers: keep under about 50 shapes visible at once, no raster
  images inside the file unless they are under 20 KB, no
  expressions the target player does not run, no merge-path
  chains. Count frames at 60 fps only when the design needs it;
  30 fps halves the keyframes [judgment].
- Rive: the runtime adds its own weight (the canvas runtime is
  a separate script download); use it where state-driven
  interaction pays for that, otherwise Lottie [judgment].
- Page budget: all motion assets together stay under the weight
  the web developer sets for the template; report the number
  beside the render in [measuring a render](measuring-a-render.md).
- Licence first: see [Lottie and Rive](tool-lottie-rive.md) for
  the share-alike rule on library files.

## Failure modes

- Autoplay loops that never stop beside body text: fails 2.2.2
  unless a control exists; add a pause button or end the loop at
  five seconds [S24].
- A 2 MB Lottie on a landing page: the first paint stalls on a
  mobile connection; export again with fewer layers or ship
  video.
- Reduced variant forgotten in the email or in-app version:
  email clients may not run the query at all; give them a
  still [unverified].

Guidance for marketers, not legal advice; confirm with the client's
accessibility owner before acting.
