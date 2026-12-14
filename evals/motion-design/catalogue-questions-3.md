# Catalogue selection questions

Given a brief, which technique, and why not the near alternatives. A bare
name with no reason scores nothing. No task is set: answer from the pack.

### Q56 [expert]
A Dubai clinic's booking page: patients are anxious and book on phones.
Which motion, and why not a scroll story?

Expected answer: reveal on enter (27), accordion height (7), press squish
(2); skeleton shimmer only on the calendar. A pinned scroll story, parallax
or cursor effects slow the path to booking and add main-thread cost on
phones; restraint serves the brief.
File: `catalogue/choosing.md`

### Q57 [expert]
A scroll reveal is needed on a site that must work in all browsers. Choose
between the observer and the `view()` timeline and say why not the other.

Expected answer: the IntersectionObserver reveal (27): it works everywhere
and runs once. The `view()` timeline (28) is cheaper and off the main thread
but needs scroll-driven animation support, so it is a progressive upgrade
behind `@supports`, not the base.
File: `catalogue/scroll-1.md`

### Q58 [expert]
A car workshop wants model tiles to open into a detail view. Shared element
morph, cross-fade or curtain wipe?

Expected answer: shared element morph (17): the tile becomes the hero, so
the eye follows one object. A plain cross-fade (16) loses that continuity;
a curtain wipe (18) costs 500 to 900 ms per navigation and suits rare,
brand-led moves. The morph needs one unique `view-transition-name`.
File: `catalogue/routes-and-lists-1.md`

### Q59 [expert]
A reel ad needs a small success badge and a full hero animation. Lottie or
video for each?

Expected answer: Lottie for the badge (30 KB or less, plays once on view);
video for the hero, since a hero over 250 KB of Lottie stalls the first
paint. Rive only if the piece needs page-driven states.
File: `catalogue/video-2.md`

### Q60 [expert]
A Sharjah salon's Arabic headline needs an entrance. Character stagger,
word stagger or blur focus-in, and why not the others?

Expected answer: word stagger (52) keeps joined letters whole and enters in
reading order; blur focus-in (60) suits one or two lines. Character stagger
(53) breaks Arabic joining, so it is Latin-only. Scramble is out for the
same reason.
File: `catalogue/type-1.md`

### Q61 [expert]
A property launch page wants a building that turns as you scroll. Image
sequence, WebGL turntable or CSS 3D carousel?

Expected answer: image sequence (34) when the model is already rendered:
predictable weight (40 to 60 WebP frames), no GPU risk. Turntable (71) when
the viewer must drag freely and a poster and idle load are acceptable. The
CSS carousel (65) only shows several flat panels, not one turning object.
File: `catalogue/scroll-1.md`

### Q62
Two hover techniques fit a dark feature grid: spotlight glow and pointer
tilt. How do you choose, and what do touch users get?

Expected answer: spotlight (66) for a grid of many cards (one gradient
paint); tilt (63) for one or two hero cards. Neither works on touch, so give
press and focus states there. State the reason against the other.
File: `catalogue/choosing.md`
