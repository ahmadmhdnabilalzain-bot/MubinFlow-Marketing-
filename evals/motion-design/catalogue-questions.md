# Catalogue questions

Technical questions on the motion catalogue
(`skills/motion-design/catalogue/`). Questions marked [expert] ask for the
reason behind a number or a failure, as an interviewer would. No task is
set: the answer comes from the pack.

### Q1
What are the default duration and easing of the hover lift, and what does it
do under reduced motion?

Expected answer: 180 ms (range 120 to 240) with out-quart
`cubic-bezier(.25,1,.5,1)`; it lifts 4 px and widens the shadow, and only on
`(hover:hover)`. Under reduced motion the shadow change stays and the lift is
dropped.
File: `catalogue/interface-controls-1.md`

### Q2
How far does a pressed button shrink, how long does the press take, and what
replaces the scale for reduced motion?

Expected answer: to 96 per cent scale (never more than 4 per cent shrink) in
80 to 200 ms, default 120. Reduced motion swaps the scale for a background
10 per cent darker.
File: `catalogue/interface-controls-1.md`

### Q3
Why does the underline sweep set its transform origin on the logical side,
and how is Arabic handled?

Expected answer: the line must grow from the reading start edge. The base
rule uses `transform-origin: left` and a `[dir=rtl]` rule switches it to
right, so the line grows from the right in Arabic. Duration 180 to 320 ms,
default 240, out-quart.
File: `catalogue/interface-controls-1.md`

### Q4
Give the toggle switch duration, easing and the RTL fix for the thumb.

Expected answer: 120 to 200 ms, default 160, standard easing
`cubic-bezier(.2,0,0,1)`. The thumb travels 28 px; under `[dir=rtl]` the
translate is negated and the thumb starts at `inset-inline-start`.
File: `catalogue/interface-controls-1.md`

### Q5 [expert]
How does the accordion open to natural height without measuring in
JavaScript, and what must the child have?

Expected answer: the wrapper transitions `grid-template-rows` from `0fr` to
`1fr`; the single child needs `overflow: hidden` so it can shrink to zero.
260 ms default, standard easing. It animates layout, so use it for one panel.
File: `catalogue/interface-controls-1.md`

### Q6 [expert]
Which two CSS features make the modal enter animation work on a `<dialog>`
without JavaScript timers?

Expected answer: `@starting-style` supplies the opening values, and the
`allow-discrete` keyword in the transition shorthand (here on `overlay` and
`display`) lets those discrete properties transition. Duration 160 to 300
ms, default 220, out-expo, scale from 96 per cent.
File: `catalogue/interface-controls-1.md`

### Q7
What is the bottom sheet's default duration and why is it a phone pattern?

Expected answer: 300 ms (220 to 400), out-expo, transform only. It places the
content in the thumb zone and matches native sheets; on desktop use a menu or
modal. Reduced motion: appear in place with a 100 ms fade.
File: `catalogue/interface-controls-2.md`

### Q8
When should a skeleton shimmer not be used, and what are its numbers?

Expected answer: for loads under about 300 to 400 ms (it flashes) and as a
full-screen skeleton. The sweep is 1200 to 2000 ms, default 1600, linear;
reduced motion shows static grey blocks. Limit to about 6 blocks.
File: `catalogue/interface-controls-2.md`

### Q9
Which loader suits an unknown wait, and which suits a known one?

Expected answer: the progress ring fills to a measured value and is for known
progress such as uploads (600 to 1600 ms, linear); never fake progress. For an
unknown wait use a calm pulse or a skeleton instead.
File: `catalogue/interface-controls-2.md`

### Q10
What does the magnetic button do, within what distance, and when is it
skipped?

Expected answer: it leans toward the pointer within 60 px of its edge, by 30
per cent of the offset, easing out-expo at 200 to 450 ms. It is bound only
when `(hover:hover)` and reduced motion allows; never on touch or in forms.
File: `catalogue/interface-controls-2.md`

### Q11
Give the cross-fade View Transition numbers and its reduced-motion rule.

Expected answer: 200 to 400 ms, default 300, standard easing, set on
`::view-transition-group(root)`. When the query reads reduce, call the update
directly instead of `document.startViewTransition`.
File: `catalogue/routes-and-lists-1.md`

### Q12
What property makes a shared-element morph, and what breaks it?

Expected answer: `view-transition-name` on the one element in each state
(here `hero`), with the group animation at 300 to 500 ms, default 400. Two
elements with the same name on screen at once make it fail.
File: `catalogue/routes-and-lists-1.md`

### Q13
Why is the curtain wipe limited to brand-led sites, and what are its numbers?

Expected answer: it costs 500 to 900 ms (default 700) on every navigation, so
it suits sites where navigation is rare and the panel colour carries the
brand. In-out easing `cubic-bezier(.65,0,.35,1)`; reduced motion skips the
curtain and cross-fades about 150 ms.
File: `catalogue/routes-and-lists-1.md`

### Q14
What are the route slide push's travel and fade, and how does RTL change it?

Expected answer: the old view moves 30 per cent and fades to 0.4 while the
new one enters from 100 per cent, 260 to 420 ms, default 340, standard
easing. In RTL the new view enters from -100 per cent.
File: `catalogue/routes-and-lists-1.md`

### Q15
How many items should be animated in a stagger list entry and how far apart?

Expected answer: up to 8 rows, 40 ms apart, so the total delay stays at or
under 240 ms; each row rises 12 px over 320 ms (240 to 420) with out-quart.
Reduced motion shows all rows with no animation.
File: `catalogue/routes-and-lists-2.md`

### Q16
At what drag distance does a dismissible card leave, and how does it end?

Expected answer: past 30 per cent of its width it flies out (and fades);
otherwise it animates back to zero. The release animation is 200 to 450 ms,
default 300, out-expo. Set `touch-action: pan-y` so vertical scroll works.
File: `catalogue/routes-and-lists-2.md`

### Q17
What should a count-up count to, and what keeps the figure from jittering?

Expected answer: only a real figure, never invented or a price. 800 to 1800
ms, default 1200, out-expo; `font-variant-numeric: tabular-nums` keeps the
width stable. Reduced motion prints the final number at once.
File: `catalogue/routes-and-lists-2.md`

### Q18
What may a preloader counter be tied to, and when should it not be used?

Expected answer: real loaded bytes, never a fake timer. 1200 to 2600 ms,
default 1800. Not for light pages, nor for waits over 3 s with nothing to see
(use a poster). Reduced motion shows the percentage and removes the panel.
File: `catalogue/routes-and-lists-2.md`

### Q19 [expert]
What is the difference between the IntersectionObserver reveal and the
`view()` timeline reveal in cost and support?

Expected answer: the observer toggles a class once (400 to 800 ms, default
600, out-quart) and works everywhere. The `view()` timeline runs scroll-linked
with no JavaScript and no duration, on the compositor, but only in browsers
that support scroll-driven animations, so guard it with `@supports`.
File: `catalogue/scroll-1.md`

### Q20
Which technique tells the reader how far they are through a long article,
and what does it use?

Expected answer: the scroll progress bar, a 3 px bar with `scaleX` driven by
`animation-timeline: scroll(root)`; no scroll listener. It keeps the origin
on the reading start edge and stays under reduced motion because it is a
position cue.
File: `catalogue/scroll-1.md`

### Q21
How many frames and what size should an image sequence use on a phone?

Expected answer: 40 to 60 WebP frames, about 960 px wide and about 12 KB
each, drawn to a canvas only when the index changes. Not more than 90 frames
on a phone. Reduced motion shows the poster frame.
File: `catalogue/scroll-1.md`

### Q22
What is the maximum parallax travel and the layer limit?

Expected answer: no more than 20 per cent of the layer height and 3 layers,
none of them text. The demo moves layers 20, 60 and 120 px over a 400 px
range. Reduced motion leaves all layers at rest.
File: `catalogue/scroll-1.md`

### Q23
When is horizontal scroll the wrong choice, and what replaces it on a phone?

Expected answer: for content people compare side by side, and on phones.
There use native swipe with `scroll-snap`. Under reduced motion the panels
stack vertically.
File: `catalogue/scroll-1.md`

### Q24
What makes the clip-path image reveal scroll-linked, and what is its
duration?

Expected answer: `animation-timeline: view()` with `animation-range: entry
0% entry 90%`; it has no duration, the scroll sets the pace. Starting clip is
`inset(40% 0 40% 0)`. Reduced motion shows the image whole.
File: `catalogue/scroll-2.md`

### Q25
What are the marquee loop's speed limits and its accessibility rule?

Expected answer: 20 to 45 s per loop (default 30 s), linear, never over about
60 px per second, and never for text people must read. It pauses on hover and
focus; reduced motion shows a static wrapped row.
File: `catalogue/scroll-2.md`

### Q26 [expert]
When do you pin with GSAP ScrollTrigger rather than CSS, and what guards
reduced motion?

Expected answer: when a timeline of several chained steps must scrub with the
scroll that CSS timelines cannot sequence. The tween is created inside
`gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', ...)`, so
nothing runs under reduce. Use `scrub: .5` to smooth.
File: `catalogue/scroll-2.md`

### Q27 [expert]
What does `ScrollTrigger.batch` do and when is it worth it?

Expected answer: it groups the callbacks of many triggers inside a short
interval and hands over an array, so a grid of 12 or more cards can stagger
as one group (here 0.08 s apart, 0.7 s, power3.out) without a trigger and
observer per card.
File: `catalogue/scroll-2.md`

### Q28
Why is Lenis limited to story sites and what is its default behaviour on
touch?

Expected answer: it smooths wheel scroll with inertia (lerp .1), which suits
scrubbed stories but fights native find, anchors and shop pages. Touch stays
native by default. Do not start it when reduced motion is set.
File: `catalogue/scroll-3.md`

### Q29
How is the sticky card stack built and what is its content limit?

Expected answer: `position: sticky` cards with a `view()` timeline scaling
earlier cards to 0.92 as they exit. 3 to 5 items with short text, because the
covered cards are hidden. Reduced motion keeps plain stacked cards.
File: `catalogue/scroll-3.md`

### Q30
What limits the scroll velocity skew?

Expected answer: the skew is clamped at 3 degrees (never over 4) and eased
with a 0.12 lerp each frame, 150 to 400 ms to settle; it is for image grids
on desktop wheel scroll, not text-heavy cards. Reduced motion: none.
File: `catalogue/scroll-3.md`
