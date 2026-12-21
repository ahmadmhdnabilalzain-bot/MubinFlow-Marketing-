# Playbook: first-screen craft numbers for Latin-script pages

Use when a maker builds, or a reviewer judges, the first screen and
the motion of a landing page that carries real footage or a strong
picture. The numbers below are starting points for English pages. The
site judge standards and the UI bans always win over them, and the
Arabic pack wins for every Arabic line.

Trigger: a brief for a landing page, a hero, a studio or portfolio
home page, or a redesign whose first screen feels ordinary.
Inputs: the client's own picture or footage, the brand colours, the
mood in three words, the languages.
Output: a first screen built to these numbers, a list of the places
where the page broke a number on purpose and why.

Steps that read this file: the website maker (while building the first
screen), the quality reviewer (while scoring it against the failure
table in section 8), and the UI-ban gate (nothing here weakens it).

Verified: 2026-12-21. Source: an open-licence landing-page skill
(MIT), listed in `docs/plan/repo-survey-2.md`; written in our words.
Numbers marked `[judgment]` are rules of thumb, not platform limits.

## 1. Where our own rules win

Read these first; each overrides a number further down.

- Pure black is banned: the dark void is #08080A, inside #070709 to
  #0D0D11. Never use #000 or #050505 as a page ground.
- Gradient text is banned, so a metallic or sweeping gradient on a
  headline word is out. Emphasis comes from italic, weight or colour.
- Typewriter and scramble headlines are banned. A headline appears
  once and stays.
- A full-screen preloader curtain is banned. The page shows at once.
- Standard interface motion stays under 500 ms, micro-motion 150 to
  300 ms. A hero entrance may run to about 1 s, once.
- Never fade every block up on scroll with the same stagger.
- No scroll-jacking and no cursor takeover: native scroll, native
  cursor. A hover effect is a bonus, never the only route.
- Arabic never takes letter-spacing; Arabic body is 16 px or more
  with line-height 1.6 or more. Section 3 is for Latin only.
- The first screen of a landing page is a headline of 4 to 7 words
  and a lead of 20 to 35 words (4qj). This beats section 9.

## 2. One idea on the first screen

- The first screen holds a mark, a short nav, one headline, one lead,
  one or two actions and one picture. At most one quiet strip may sit
  on it: client marks, two or three figures or social links.
- Put no cards, no figure grid and no icon stack in the first screen
  unless the stack is the idea.
- The picture carries the design and the interface stays quiet: three
  to five nav links, small text, pill actions.
- Anchor the text on purpose, one of four ways: a centred stack, a
  headline low on the left with a small block low on the right, a
  left column centred vertically, or labels in the four corners
  around a large headline. Centred is the safe choice, not the best.
- Text and subject never overlap. Give the subject the centre or the
  right third and the text the empty side. Move the picture first
  (focal point, a larger crop, a shift) before shrinking the text.
- Space: lead at most 28 to 42 rem wide, side blocks 240 to 320 px,
  bottom padding 40 to 80 px on desktop, side margins 20 to 24 px on
  a phone and 48 to 64 px on desktop. `[judgment]`
- Depth comes from layers, not decoration: a large word behind a cut
  out subject, a cut out over the headline, a frame over footage.
  Never blobs, orbs or glows as "the visual".

## 3. Type numbers (Latin only)

- Display: 72 to 96 px on desktop, 36 to 48 px on a phone; line
  height 0.9 to 1.05; tracking -0.02 to -0.05 em; weight 400 to 500.
- Mega word: 14 to 28 vw; line height 0.75 to 0.88; tracking -0.04
  to -0.08 em; weight 800 to 900.
- Body: 14 to 18 px; line height 1.5 to 1.6; tracking 0 to -0.01 em;
  weight 300 to 400.
- Label: 10 to 13 px; line height 1 to 1.3; tracking +0.15 to
  +0.3 em; weight 500 to 600.

- The headline is five to six times the body size: scale does the
  work, not bold. Use `clamp()` so it follows the width.
- Break a headline by hand into two or three lines; keep each line on
  one line on desktop and let them flow on a phone.
- At most two families, plus one mono for labels. Load only the
  weights in use, with `font-display: swap`.
- Labels (indices such as 01 / 05, eyebrows, small metadata) are the
  only place for wide tracking and for uppercase.
- A wordmark is tight text with a small superscript mark or a small
  custom mark, never a generic icon beside a bold word.

## 4. Colour

- One ground, one ink, one or two greys, at most one accent. The
  accent marks no more than three kinds of element, for example the
  main button, a dot and one glyph.
- Rank text by opacity, not by new colours: 100, 80, 60 and 40 per
  cent of the ink over a picture. Hairlines are 6 to 20 per cent.
- The page ground equals the picture's edge colour, so a picture
  needs no overlay and the page never flashes white.
- Near-black grounds sit in the void band of section 1; light grounds
  are warm off-whites such as #F0F0EE or #F7F5F0, never pure white.
- Theme the text-selection colour to the brand.
- Define colours as tokens so an opacity step is a token change.

## 5. Surfaces and buttons

- One material, defined once and reused: the same glass or frost on
  the nav, chips, cards and second buttons. No extra border classes
  on top of it.
- The main button is solid and inverse to the ground, 14 px, weight
  500, padding 10 to 12 px by 20 to 32 px; the second is glass, ghost
  or a text link. Radii stay consistent: pills for actions, 20 to
  40 px for cards.
- Small proof pieces that earn trust: an announcement chip with one
  line, three overlapping avatars with one line of proof, two to four
  figures with muted labels, a client strip at 40 to 50 per cent
  (a client's mark needs their written permission on record:
  rv-s2-works-with-marks.md, section 5).
  Only real clients, real figures and real people; never invented.
- A fine grain layer at 4 to 15 per cent opacity, never catching the
  pointer, joins picture and interface and hides banding.

## 6. Entrance motion

- Order of arrival: nav, eyebrow, headline, lead, action, strip.
  Steps of 0.1 to 0.2 s, whole sequence done by about 1.5 s.
- Each piece rises 20 to 30 px and fades in; 0.6 to 1.1 s, 0.8 s as
  the default. One headline treatment per page: words blurring in at
  100 ms steps, or lines rising out of a mask.
- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` for entrances,
  `cubic-bezier(0.4, 0, 0.2, 1)` for state changes, linear only for a
  logo or text band that scrolls on its own.
- The picture fades in over about 500 ms once it can play, or settles
  from 1.06 to 1 scale over 1.8 s. Never a CSS transition on a video.
- Hovers stay small: scale 1.05 at most, 150 to 300 ms, a press at
  0.97. Release a transform when the entrance ends so hovers work.
- Not animated, which is where restraint shows: backgrounds, decor,
  anything that pulses or floats, shine on a headline. The footage is
  the ambient motion; slow loops run 30 to 60 s.
- Reduced motion shows the final state with no smoothing. The resting
  state is visible with script off: nothing waits at opacity 0.

## 7. Choosing the one signature

Pick one idea the page is remembered for (a real 3D object, a film
that scrubs, a large word behind a cut-out, a pinned stage) and add
two to four quiet supports: an entrance, one material, one type move,
a reveal below the fold. At most one heavy technique per page. Never
stack five effects in a viewport; when two compete, cut one.

## 8. Failure table: a reviewer's checks

Each line is a failure, then its guard.

- White flash: ground set in the first CSS rule; picture fades in.
- Visible loop seam: cross-fade the loop, or footage made to loop.
- Text unreadable on footage: a quiet zone in the shot, a fade to
  the ground, a soft text shadow; never a flat dark wash.
- Tall phone cut off: `100svh` (`100dvh` where needed) and safe-area
  padding.
- Layout shift: reserve the picture ratio; fixed-height rotating text.
- Scrubbed clip jitters: seek only when idle; ease the target.
- Two animations fight: cancel the earlier frame; lock 650 to 1000 ms.
- Blank page if script fails: resting state shown; final state forced
  after two frames.
- Hover-only effect on touch: off under 1024 px or when
  `hover: none`.
- Sideways scroll: `overflow-x: clip` on the root; clip vw words.
- Open menu lets the page scroll: lock scroll while open; close on a
  link, Esc and resize.

## 9. Words on a Latin first screen

- Headline: three to nine words over two or three lines, a two-beat
  statement or a contrast pair; section 1 narrows it to 4 to 7 on a
  landing page. Emphasis by italic or muted colour, never bold.
- Lead: one or two sentences with a concrete benefit; 20 to 35 words.
- Nav: three to five labels of one or two words. Action: two or three
  words, verb first, and repeat the main label in the nav.
- Small texture is allowed when true: an index number, a real city,
  "taking projects this month" only while it is true.
- Never placeholder text, "Feature 1", or emoji used as icons.

## 10. Phones

- Figure grids go from four across to two by two; footer rows become
  columns; actions stack at full width at 560 px and below.
- Short laptops (height below 850 px and below 720 px) get their own
  steps so a single-screen hero stays whole.
- Footage either stays full-bleed with a portrait focal point and a
  stronger scrim on the text side, or moves below the text.
- Done when a reviewer has the desktop and the phone screenshots in
  front of them and names the two weakest items of sections 2 to 6.
