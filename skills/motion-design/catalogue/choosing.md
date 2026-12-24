# Choosing and combining catalogue techniques

Read after the [catalogue index](index.md) when a brief arrives and the
question is which techniques, how many, and what to leave out.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- the job a move does: line 21
- how much motion one screen can carry: line 54
- invented UAE examples by business: line 83
- what works together and what clashes: line 120
- Arabic and right to left: line 148
- no technique is a default: line 161
- the review before a motion goes out: line 169

Numbers here are [judgment] unless a source tag is given. The catalogue's own
ranges are in `scripts/catalogue-ranges.mjs` and are what the checker reads.

## The job a move does

Name the job first, then take the technique from that row.

- Answer a touch or click (feedback): press squish (2), ripple press (14),
  toggle switch (4), checkbox tick draw (5). 80 to 200 ms; the viewer must
  see the answer inside 100 ms [S917].
- Show that something arrived: reveal on enter (27), `view()` reveal (28),
  stagger list entry (23), toast (10). 160 to 800 ms.
- Show that the place changed: View Transition cross-fade (16), shared
  element morph (17), route slide push (19), bottom sheet (9), curtain wipe
  (18). 200 to 700 ms.
- Show that content moved: FLIP list reorder (20), grid filter (21), card
  expand (22), accordion height (7). 240 to 600 ms.
- Explain in order: sticky pin with steps (30), text fill scrub (31),
  horizontal scroll (33), image sequence (34).
  Scroll-linked; there is no duration to set.
- Wait honestly: skeleton shimmer (12), progress ring (13). Tie
  progress to real work, never to a timer. No preloader (26) on our
  sites.
- Make one moment memorable: clip-path image reveal (35), shader hover warp
  (68), turntable orbit (71), logo wipe reveal (76). Once per page.
- Add a quiet atmosphere: noise gradient (70), marquee (40), gradient sweep
  text (58). Slow, low contrast, off for reduced motion.

Frequency decides length: the more often a person sees a move, the shorter
and quieter it must be; a control used fifty times a day gets 100 to 200 ms
and a settle that is already over before they look [S922][S917].

Curve by direction: out for arrivals, in for exits, in-out only for moves
that start and end off screen; an exit lasts 70 to 80 per cent of its
entrance [S923][S915].

## How much motion one screen can carry

- One lead: one thing at full strength at a time. A second mover of equal
  strength halves the first (see [choreography](../choreography.md)).
- Support is smaller and later: at most two supporting moves, started after
  the lead, at 30 per cent of its amplitude or less.
- Ambient is one slow thing at most; two ambient layers read as noise.
- At most three things moving at the same moment in any frame of a page.
- At most one scroll-linked pin per 3 screens of content; two pins in a row
  trap the reader.
- A page carries one "memorable moment" from the list above, not three.
- Stagger totals stay at or under 240 ms for lists; split-text staggers at or
  under 600 ms in total.
- Run time of any entrance sequence before the content is readable: 800 ms at
  most [judgment].

Budget in bytes and frames on a phone:

- Animate transform and opacity first; they avoid layout and paint [S918].
- Scroll-linked CSS timelines can run off the main thread; scroll event
  handlers cannot [S913].
- One WebGL canvas per page for hover warps; 30 fps is enough for a
  background shader; render at half size and scale up.
- Particles only over a real picture, never forming one; no blur filter on
  blocks over 2 lines.
- Lottie: icons 30 KB or less, hero 100 KB or less; above 250 KB use video
  ([reduced motion and Lottie weight](../reduced-motion-and-lottie-weight.md)).
- Touch has no hover: the hover-only techniques (1, 3, 15, 55, 63, 66, 68, 72,
  75) are skipped on touch; give touch the press and focus states instead.

## Invented UAE examples

Fictional businesses. Techniques are named by catalogue number.

- A Jumeirah coffee house with a seasonal menu page: type is the hero.
  Mask line reveal (36) for the headline, word stagger (51) in English and
  Arabic (52), clip-path image reveal (35) for each drink, underline sweep
  (3) on links, press squish (2) on the order button. Leave out parallax and
  particles; the product is the picture. A 3D rotating dish is a
  `web-developer` scene, not a catalogue move.
- A Deira dental clinic: restraint. Reveal on enter (27), accordion height
  (7) for treatment questions, toggle switch (4) for language, skeleton
  shimmer (12) only on the booking calendar. No scroll pins, no cursor
  effects; people are anxious and want to book quickly.
- A Dubai South car workshop configurator: Pointer tilt card (63) for models,
  turntable orbit (71) on the client's supplied model or photographs only,
  with drag, shared element morph (17) from model tile
  to detail, count-up (25) never for the price (the price changes with
  options and is shown at rest). Skip burst on success (code draws no
  pieces) and kinetic rows; the vehicle is the point.
- An Abu Dhabi property developer's launch page: image sequence (34) of one
  building turning (48 frames), sticky pin with steps (30) for three claims,
  horizontal scroll (33) for floor plans on desktop only, scroll path draw
  (47) for the commute line. Phone gets native swipe (37) in place of the
  horizontal scroll.
- A Sharjah ladies' salon: clip-path image reveal (35), marquee (40) of
  services, highlight draw (62) on the offer, ripple press (14) on booking,
  blur focus-in (60) for Arabic headlines. Keep every move soft; 400 to
  800 ms.
- A Ras Al Khaimah delivery service: scroll path draw (47) for the route,
  scroll-linked counter (44) for real totals, odometer digits (59) for
  live order counts, toast (10) for "added to cart", route slide push (19)
  between checkout steps.
- A Fujairah dive school's reel ad (video): logo wipe reveal (76), kinetic
  headline on beats (80), caption word highlight (81), end card pulse (79).
  Same four every episode; only the hook line changes.

## What works together and what clashes

Works:

- A reveal (27) with a stagger (23): the reveal triggers, the stagger spaces
  the children; one curve family, out-quart.
- A shared element morph (17) with a cross-fade (16): the morph leads, the
  rest of the page fades under it in the same 300 to 400 ms.
- Sticky pin (30) with a counter (44): the pin holds the stage, the counter
  gives the eye something to follow.
- Pointer tilt (63) with spotlight glow (66) on the same card: the glow
  follows the same pointer; set both from one handler.
- A turntable orbit (71) with a poster and skeleton: poster first, canvas on
  idle, so nothing waits on the model.

Clashes:

- A damped scroll-read (43) with a native scroll-snap section set (50):
  easing fights snapping; choose one.
- Parallax (32) with velocity skew (49) with zoom-through (39): three
  scroll-linked motions on one hero; pick one.
- Curtain wipe (18) with the View Transition cross-fade (16): two page
  transitions; the curtain should replace the cross-fade, not follow it.
- Marquee (40) beside a kinetic type row (56): two drifting rows in view.
- A moving picture behind body text: low contrast and constant motion.
- Any hover technique as the only way to reach content: keyboard and touch
  users cannot hover.

## Arabic and right to left

- Order of entry follows the sentence: DOM order does it for word staggers.
- Direction of travel follows the language for slides and wipes; lists and
  tabs read right to left, so their indicators start at the right.
- Never split an Arabic word into letters; split by word or line only.
- Variable weight on Arabic is weight, not letter-spacing; never track
  Arabic.
- Counters: `toLocaleString('ar-AE')` printed Latin digits (2,400) and
  `toLocaleString('ar-AE-u-nu-arab')` printed Arabic-Indic digits in Node
  here; which numerals a brand uses is the client's choice, then set it once.
- Mirror arrows and progress direction, but not logos, play icons or clocks.

## No technique is a default

Every entry says what briefs it fits and what it does not. When you choose
one, write two things in the spec: why it fits this brief, and why each near
alternative does not (reveal on enter against the `view()` reveal; curtain
wipe against cross-fade; Lottie against video). A choice with no stated
reason is a habit, not a decision.

## The review before a motion goes out

1. Every move is a row in the spec and the checker passes
   (`scripts/check-motion-spec.mjs`).
2. Each row has a reduced variant, tested by switching the setting on and
   reloading: nothing but opacity moves and the screen holds still [S903].
3. The page was read with `dir=rtl` and showed no horizontal overflow.
4. A frame-rate trace on a mid phone profile shows no frame over 50 ms during
   the entrance; interaction responds inside 100 ms [S917].
5. The first paint has content, never a preloader.
6. Keyboard focus reaches everything a hover reveals.
7. No move repeats forever beside text unless a pause control exists
   ([reduced motion and Lottie weight](../reduced-motion-and-lottie-weight.md)).
8. One memorable moment, not three.

Guidance for marketers, not legal advice; confirm with the client's
accessibility owner before acting.
