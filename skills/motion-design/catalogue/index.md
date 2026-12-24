# Motion catalogue

87 named motion techniques, each with numbers, code that
was run here, a reduced-motion fallback and a phone cost. Link into
[motion design](../SKILL.md); read the judgement files first.

Verified: 2026-12-13. Vendor reads: [vendor-reads.md](vendor-reads.md).

Two rules stand above every entry. GSAP is never used on any site: skip
entries 21, 41 and 42 and use their near alternative. Code draws lettering,
small one-colour menu icons and bars of real figures only: an entry that
shows an object or other picture takes a supplied or generated file, and
code only moves it.

## How to use it

1. Name the feeling and the job ([motion judgement](../motion-judgement.md)).
2. Find the technique below; read its "Not for" before its code.
3. Take the numbers as the range; leave them only for a reason.
4. Write the move into a spec and run the checker (below).
5. Ship the reduced variant with the first version, not later.

Each entry gives: looks, fits, not for, numbers, reduced motion, phone
cost, right to left, what was checked here, then the code.

## The curves used

- out-quart: `cubic-bezier(.25,1,.5,1)`; default for things that arrive or
  respond.
- out-expo: `cubic-bezier(.16,1,.3,1)`; longer, softer settle for large moves
  and hero type.
- standard: `cubic-bezier(.2,0,0,1)`; between two resting places (Material 3
  standard).
- in-out: `cubic-bezier(.65,0,.35,1)`; wipes and curtains that start and end
  off screen.
- linear: `linear`; scroll-linked, progress and conveyor moves only.
- steps: `steps(n, end)`; typewriter and frame-stepped moves.
- spring: `spring()`; damping 12, mass 0.6.

Rule: out for arrivals, in only for exits, in-out only for
moves that start and end hidden [judgment][S922][S923]. Frequent
interface moves stay at 100 to 300 ms [judgment][S917][S915].

## The five groups

### [Interface controls (1)](interface-controls-1.md)

- 1. Hover lift: A card rises 4 px and its shadow widens on pointer hover.
- 2. Press squish: A button sinks to 96 per cent scale while pressed, springs
     back.
- 3. Underline sweep: A line draws under a link from the reading start edge.
- 4. Toggle switch: A thumb slides across a track and the track changes
     colour.
- 5. Checkbox tick draw: A tick draws itself inside a box when checked.
- 6. Menu dropdown reveal: A menu grows out of its button with a clip and a 6
     px drop.
- 7. Accordion height: A panel opens to its natural height with no JS
     measuring.
- 8. Modal scale-in: A dialog rises from 96 per cent with a dimmed backdrop.

### [Interface controls (2)](interface-controls-2.md)

- 9. Bottom sheet slide: A sheet slides up from the bottom edge and stops
     under the thumb.
- 10. Toast: A short message slides in from the edge, waits, and leaves.
- 11. Tab indicator slide: A bar glides under the active tab and stretches to
     its width.
- 12. Skeleton shimmer: Grey blocks hold the layout while a soft highlight
     passes over.
- 13. Progress ring loader: A ring fills to a measured percentage, then ticks
     over.
- 14. Press ripple: A circle grows from the touch point and fades inside the
     button.
- 15. Magnetic button: A button leans toward the pointer within 60 px, then
     settles.

### [Routes, shared elements and lists (1)](routes-and-lists-1.md)

- 16. View Transition cross-fade: The old page dissolves into the new one in
     one call.
- 17. Shared element morph: A thumbnail grows into the hero of the next view.
- 18. Curtain wipe: A solid panel sweeps across, the page changes, it sweeps
     off.
- 19. Slide push: The new view pushes the old one 30 per cent and fades it.
- 20. FLIP list reorder: Rows glide to their new places after a sort.
- 21. Grid filter (GSAP Flip): Tiles that stay slide to new cells, the rest
     fade out.

### [Routes, shared elements and lists (2)](routes-and-lists-2.md)

- 22. Card expand to panel: A card grows in place into a detail panel, content
     fades in.
- 23. Stagger list entry: Rows rise 12 px and fade in, 40 ms apart.
- 24. Drag to dismiss with spring back: A card follows the finger; past 30 per
     cent it leaves, else it springs back.
- 25. Number count-up: A figure runs from 0 to its value and settles.
- 26. Preloader counter: A large 0 to 100 counter runs while assets load, then
     lifts away.

### [Scroll motion (1)](scroll-1.md)

- 27. Reveal on enter (IntersectionObserver): Blocks rise 24 px and fade in
     once as they enter the screen.
- 28. Reveal with view() timeline: An element fades and rises as it crosses
     the lower third.
- 29. Scroll progress bar: A 3 px bar at the top fills with the page scroll.
- 30. Sticky pin with steps: A visual stays put while text steps change beside
     it.
- 31. Text fill on scroll: A paragraph turns from dim to bright word by word
     as you read.
- 32. Parallax layers (CSS): Far layers move slower than near ones as the page
     scrolls.
- 33. Horizontal scroll section: Vertical scroll slides a row of panels
     sideways while pinned.
- 34. Image sequence scrub: Scrolling plays 60 pre-rendered frames of a
     product turning.

### [Scroll motion (2)](scroll-2.md)

- 35. Clip-path image reveal: An image opens from a thin slit to full frame as
     it enters.
- 36. Line mask reveal: Each headline line slides up from behind its own mask.
- 37. Snap carousel with scale: Cards snap to centre; the centred card is full
     size, others 90 per cent.
- 38. Header hides on scroll down: The bar slides away when scrolling down and
     returns on scroll up.
- 39. Zoom-through hero: The hero scales up and fades as you scroll, the next
     section is behind.
- 40. Marquee loop: A line of logos or words drifts forever at a calm speed.
- 41. GSAP pin and scrub: A section pins while a timeline of 3 moves scrubs
     with the scroll.
- 42. GSAP batch reveal: Cards entering together stagger in as one group.

### [Scroll motion (3)](scroll-3.md)

- 43. Native scroll, read: The page scrolls as the browser does; a number
     follows it.
- 44. Scroll-linked counter: A figure counts as its section moves through the
     screen.
- 45. Sticky card stack: Cards pile on top of each other as you scroll;
     earlier ones shrink.
- 46. Section colour shift: The page background eases to the next section
     colour on entry.
- 47. Path draw on scroll: A line draws itself down the page, tied to scroll
     position.
- 48. Split panels open: Two halves of a cover part left and right to show the
     content.
- 49. Scroll velocity skew: Cards lean 3 degrees while scrolling fast and
     settle when it stops.
- 50. Snap sections with dot index: Full-screen sections snap; a dot rail
     marks the active one.

### [Type motion (1)](type-1.md)

- 51. Word stagger (any script): Words rise and fade in one after another, 60
     ms apart.
- 52. Arabic word stagger (right to left): Arabic words enter in reading
     order, starting at the right.
- 53. Character stagger (Latin only): Letters pop in one by one, 25 ms apart.
- 54. Scramble decode: Random glyphs lock into the real word from left to
     right.
- 55. Variable weight hover: A word thickens from weight 300 to 800 on hover
     with no reflow.

### [Type motion (2)](type-2.md)

- 56. Kinetic type rows: Giant words drift in opposite directions row by row.
- 57. Typewriter by clip: A line is revealed from its start edge in discrete
     steps.
- 58. Gradient sweep text: A band of light passes over a headline once every 4
     seconds.
- 59. Odometer digits: Each digit rolls vertically to its value, last digit
     first.
- 60. Blur focus-in: A line starts 12 px soft and sharpens as it fades up.
- 61. Outline draw: The outline of a word draws itself, then the fill arrives.
- 62. Marker highlight: A highlight swipes behind a key phrase from its start
     edge.

### [Three dimensions and canvas (1)](canvas-and-3d-1.md)

- 63. Pointer tilt card: A card tilts up to 8 degrees toward the pointer with
     a moving sheen.
- 64. Card flip: A card turns 180 degrees on its vertical axis to show the
     back.
- 65. CSS 3D carousel: Panels sit on a ring and the ring turns to bring one to
     the front.
- 66. Cursor spotlight: A soft light follows the pointer across a dark
     surface.
- 67. Particle field: Eighty dots drift and link when near each other.
- 68. Shader hover warp: An image bulges around the pointer and relaxes when
     it leaves.
- 69. Ripple displacement: A ring of distortion spreads from the point you
     click.

### [Three dimensions and canvas (2)](canvas-and-3d-2.md)

- 70. Noise gradient background: Soft colour fields flow slowly behind the
     content.
- 71. Turntable with drag orbit: A model turns slowly; dragging spins it and
     it glides to rest.
- 72. Depth layers follow cursor: Foreground, middle and back layers shift by
     12, 6 and 2 px.
- 73. Burst on success: Thirty small pieces fly out of the button once and
     fall away.
- 74. SVG path morph: A circle turns into a rounded square, same point count.
- 75. Cursor follower: A ring trails the pointer and grows over links.

### [Video motion for posts and ads (1)](video-1.md)

- 76. Logo wipe reveal: A mark opens from its start edge, scales 0.9 to 1,
     then settles.
- 77. Lower third slide: A bar slides in from the start edge, the name fades,
     both leave in 70 per cent of the time.
- 78. Before and after wipe: A divider sweeps across and reveals the after
     state under the before.
- 79. End card button pulse: The call to action settles, then pulses twice by
     4 per cent.
- 80. Kinetic headline on beats: One word at a time lands on a 12-frame beat,
     each scales in over 6 frames.
- 81. Caption with word highlight: A caption line stays still while the spoken
     word lights up.

### [Video motion for posts and ads (2)](video-2.md)

- 82. Price pop with spring: A price scales from 0 with one small overshoot
     and rests.
- 83. Stat count card: A real figure counts up with a fast start and a soft
     stop.
- 84. Ken Burns push-in: A still pushes in 12 per cent over 5 s with no
     jitter.
- 85. Slide transition between clips: The next clip pushes the last one out in
     0.4 s.
- 86. Seamless looping gradient: A slow colour field whose last frame leads
     into its first.
- 87. Lottie pop-in on view: A small vector badge scales in once when it
     reaches the screen.

Motion (the `animate` function) runs the same moves from JavaScript on the
Web Animations API [S908].

## The checker

Write each move as a row and run the script:

```
node skills/motion-design/scripts/check-motion-spec.mjs spec.json
```

A row is `{"technique":"hover-lift","durationMs":180,"easing":
"cubic-bezier(.25,1,.5,1)","reduced":"no lift"}`. It flags a technique
not in the catalogue, a duration outside the range in
  `scripts/catalogue-ranges.mjs`, an
easing outside the technique's family, a duration on a scroll-linked
move, an exit over 80 per cent of its entrance and a missing reduced
variant.

## Not in the catalogue, and why

- Rive: needs a `.riv` file authored in the Rive editor; none could be
  made here, so no Rive code was run. Choose it over Lottie only when the
  piece needs a state machine driven by the page; see
  [Lottie and Rive](../tool-lottie-rive.md).
- GSAP SplitText: GSAP is not used; the catalogue splits with
  `Intl.Segmenter` [S916]. Test any splitter on joined Arabic before use.
- Spline, Babylon.js and PlayCanvas scenes belong to the web developer's
  3D files, not to this catalogue.

## Related files

- [Choosing and combining techniques](choosing.md)
- [Reduced motion and Lottie weight](../reduced-motion-and-lottie-weight.md)
- [Easing and springs](../easing-and-springs.md)
- [Principles as numbers](../principles-as-numbers.md)
- [Kinetic typography](../kinetic-type.md)
- [Arabic and Gulf motion](../method-arabic-and-gulf.md)
- [HyperFrames](../tool-hyperframes.md), [Remotion](../tool-remotion.md),
  [Lottie and Rive](../tool-lottie-rive.md),
  [FFmpeg and editly](../tool-ffmpeg-assembly.md)
- web-library: [open motion
  libraries](../../web-library/open-motion-libraries.md)

## Licences to know before shipping

- GSAP: not used, whatever its terms [S907][S8800].
- Remotion: not used; a company licence is needed above three employees
  [S910].
- Motion, lottie-web and three.js carry MIT licences (read from
  each package here).

Guidance for marketers, not legal advice; confirm with counsel before
acting.

## Choosing

- Job first: pick the group from the job, then the technique by its
  "Not for" line, then its near alternative if the brief says no.
- Cost: on a mid-range phone take low phone cost techniques; keep
  canvas, 3D and big blur for a hero that earns it.
- Brand level ([restraint.md](../restraint.md)): levels 1 and 2 take
  quiet interface and scroll entries; 3 and 4 add type, canvas, video.
- Tool: a CSS or Motion mini version never needs a heavier library.
- Ship the reduced variant with it. Trap: three scroll techniques.
