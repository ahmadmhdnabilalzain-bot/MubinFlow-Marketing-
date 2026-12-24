# Depth questions: motion design, unit D41 (1)

Questions for the files deepened in D41. Sources are in sources.md
(S16000 to S16010).

### Q1 (expert)
A render needs a quality master and a second one capped by a platform's
upload size. Which Remotion flags, and what may not be combined?
Expected answer: CRF for the master; `--video-bitrate` with `--max-rate`
and `--buffer-size` for the capped one. CRF and a bitrate are refused
together.
File: `tool-remotion.md`

### Q2 (expert)
How do you check four key frames of a Remotion piece before a full
render, and what does a frame list do from 4.0.502?
Expected answer: `--frames` with a list such as `0,30,60,90` renders
those frames as an image sequence; ranges concatenate into one video.
File: `tool-remotion.md`

### Q3 (selection)
Forty property listings, same layout, new data each week, Remotion
licence not settled. Which tool?
Expected answer: Repeated data-driven work suits code rendering; Remotion
is not used, so build in HyperFrames, which is Apache-2.0.
File: `tool-remotion.md`

### Q4 (expert)
What does a `.lottie` v2 file contain that Lottie JSON does not?
Expected answer: A ZIP with manifest.json, a/ animations, and optional
i/ images, t/ themes, s/ state machines, f/ fonts; deflate compression.
File: `tool-lottie-rive.md`

### Q5 (selection)
A hero illustration with a soft photographic blur, shown on a page.
Lottie or video?
Expected answer: Video with a poster frame: Lottie holds vector shapes,
not photographic blur; a raster inside Lottie loses its size advantage.
File: `tool-lottie-rive.md`

### Q6 (expert)
A designer's Lottie uses a wave-warp effect. What do you do before
promising delivery?
Expected answer: Play the exported file in the player the page will
use; players differ from the lottie-web reference and a missing effect
is missing for the viewer. Ask for no effects and no expressions.
File: `tool-lottie-rive.md`

### Q7 (selection)
A booking page and a brand story page. Where does Lenis go?
Expected answer: Nowhere: native scroll is read, never taken over, so the
booking page and the story page both keep it (pinned chapters move at the
visitor's own scroll speed).
File: `tool-motion-libraries.md`

### Q8 (expert)
Kind 43, native scroll read: what does the page do, what sets the pace, and
what happens under reduced motion?
Expected answer: the page scrolls as the browser does and a number follows
it; scroll-linked, no duration, the scroll sets the pace; under reduced
motion do not follow: native scroll and a still. No takeover.
File: `catalogue/scroll-3.md`

### Q9 (expert)
Motion spring: duration plus bounce, or visualDuration?
Expected answer: duration lasts exactly its length and ignores
velocity; visualDuration carries the velocity of an interrupted move,
for drags and interruptible menus.
File: `tool-motion-libraries.md`

### Q10 (expert)
A hero loop runs eight seconds beside text on a page. Which criterion
and what is needed?
Expected answer: WCAG 2.2.2 (A): auto-starting motion over five seconds
in parallel with content needs pause, stop or hide.
File: `restraint.md`

### Q11 (selection)
A tax firm asks for "more energy" in a deadline table. Response?
Expected answer: Stay at level 1 or 2; add a mask reveal on the headline
and leave figures still; record the reason.
File: `restraint.md`

### Q12 (expert)
What does Motion's `reducedMotion="user"` change?
Expected answer: Transform and layout animation turn off; opacity and
colour animation stay.
File: `restraint.md`

### Q13 (selection)
Arabic hook at 2 words a second. Unit and recipe?
Expected answer: Word or line, never character; fade and rise or line
mask; mirrored direction; hold figures still.
File: `kinetic-type.md`

### Q14 (selection)
A web headline: split to letters for a reveal?
Expected answer: Prefer a line mask on real text; per-letter spans hurt
screen-reader reading unless the whole is labelled.
File: `kinetic-type.md`

### Q15 (expert)
Six items, one beat: how to choreograph?
Expected answer: Two groups of three at most two beats apart, stagger
2 to 4 frames, spread at most 18 frames, same curve.
File: `choreography.md`

### Q16 (selection)
Parallax on a text-over-photo hero at brand level 2?
Expected answer: No; parallax fits level 3 plus, clear depth layers,
and is off for reduced motion.
File: `choreography.md`

### Q17 (expert)
Why not a counter for a rate that changed?
Expected answer: A counter from zero implies growth from nothing; show
the previous value and the new one, held, with the source.
File: `animated-data.md`

### Q18 (selection)
Claim: "share of a whole in two parts". Chart?
Expected answer: A bar or a plain number, not a pie; flat, zero base.
File: `animated-data.md`

### Q19 (selection)
Product page demo, 20 seconds, autoplay muted. What must it have?
Expected answer: A pause control (over five seconds beside content), a
reduced-motion still, and demo data only.
File: `interface-animation.md`

### Q20 (selection)
Which frame rate for a scroll-demo capture compared with a real app?
Expected answer: 60 fps; 30 for social, 24 for a film look.
File: `principles-as-numbers.md`

### Q21 (expert)
A 600 px move in 12 frames on the standard curve: pass or fail?
Expected answer: Largest step 184 px, over four times the 4 per cent
limit; add blur, lengthen or cut the distance.
File: `principles-as-numbers.md`
