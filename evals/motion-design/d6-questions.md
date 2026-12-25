# Depth questions: motion design

Depth review, unit D6. Half expert, a third selection.

### Q1 (selection)
Parallax floats behind a hero and a toast slides in. What does each become
under reduce?
Expected answer: Parallax is removed (it decorates and harms); the toast keeps
its change with a 100 to 150 ms fade, no travel.
File: `reduced-motion-and-lottie-weight.md`

### Q2 (expert)
Which WCAG criterion is Level A for auto-moving content and what is its time
test?
Expected answer: 2.2.2 Pause, Stop, Hide: starts alone, over five seconds,
beside other content needs a pause, stop or hide control [S12510].
File: `reduced-motion-and-lottie-weight.md`

### Q3 (expert)
Why can transition: none inside prefers-reduced-motion reduce be wrong?
Expected answer: It removes feedback people need such as a pressed state;
reduce travel, keep the cue.
File: `reduced-motion-and-lottie-weight.md`

### Q4 (selection)
A clinic film with a consultation scene then a chapter: which joins?
Expected answer: Cuts, plus one 9-frame dissolve at the chapter break; no whip.
File: `transitions.md`

### Q5 (expert)
Interface screen change: what NN/g durations and in versus out?
Expected answer: Most animations 100 to 500 ms; big screen change 200 to 300
ms; entering slightly longer than leaving [S12513].
File: `transitions.md`

### Q6 (expert)
Minimum scene length with a 9-frame dissolve at each end?
Expected answer: In plus out plus 12 frames: 30 frames.
File: `transitions.md`

### Q7 (selection)
A hook that may show in a profile grid: words up or hero up?
Expected answer: Hero up, words low, or words starting at y 440 or lower; the
grid crop starts near y 420.
File: `vertical-composition.md`

### Q8 (expert)
White interface text must hold 4.5:1. What ground luminance limit?
Expected answer: 1.05 / 4.5 - 0.05 = 0.183 or less [S12515].
File: `vertical-composition.md`

### Q9 (expert)
Why measure balance with the floor layers off?
Expected answer: The floor fakes weight at the bottom; the floor is tested by
the empty-band test instead.
File: `vertical-composition.md`

### Q10 (selection)
A regulated brand's end card needs a 2 s hold. Ambient move?
Expected answer: Slow push-in of 2 to 3 per cent only, restraint level 1.
File: `holds-and-ambient-motion.md`

### Q11 (expert)
How long may a declared hold run fully static?
Expected answer: 15 frames at 30 fps; beyond that add ambient motion on ground
or hero, never on text.
File: `holds-and-ambient-motion.md`

### Q12 (expert)
Why run the frozen-frame check on full-size frames?
Expected answer: A 0.2 px shift disappears at quarter size.
File: `holds-and-ambient-motion.md`

### Q13 (selection)
A flat geometric brand style: how many depth moves?
Expected answer: Two only, one light and three tones.
File: `depth-and-richness.md`

### Q14 (expert)
A dark scene cannot reach 9 tone bins. What is the floor?
Expected answer: 7 bins on the lit area (hero box grown by half its size each
side) when median luminance is under 25 per cent.
File: `depth-and-richness.md`

### Q15 (expert)
Why dither instead of heavy grain on an 8-bit gradient?
Expected answer: Noise raises banding risk and file weight; dither lightly and
compare bitrate.
File: `depth-and-richness.md`

### Q16 (selection)
A hook shows an app screen the viewer must read: turned frame or face-on?
Expected answer: Face-on; keep the turn (12 to 25 degrees) for reveals.
File: `device-frames.md`

### Q17 (expert)
In a right-to-left product, what mirrors and what does not?
Expected answer: Screen content and gesture arrows mirror; the device frame
and hardware buttons do not.
File: `device-frames.md`

### Q18 (expert)
When is a named phone model risky?
Expected answer: When the client has no right to the device's look; use a
generic outline, a rights question.
File: `device-frames.md`

### Q19 (selection)
A fine-detail raster mark in a luxury piece: which reveal?
Expected answer: Fade and settle, or cut on; stroke draw-on needs a single-
line vector mark.
File: `logo-reveals.md`

### Q20 (expert)
How should an Arabic wordmark wipe run?
Expected answer: Along the reading direction, right to left.
File: `logo-reveals.md`

### Q21 (expert)
What must never be rebuilt without the brand sheet?
Expected answer: The mark's parts; use parts assemble only when the brand
supplies layers.
File: `logo-reveals.md`

### Q22 (selection)
A performance ad on a phone feed: logo-only card or action card?
Expected answer: Action card with the action on screen; logo-only suits warm
brand work.
File: `end-cards.md`

### Q23 (selection)
A looping story with no link sticker: tap target or number or QR?
Expected answer: Number or QR, because nothing can be tapped.
File: `end-cards.md`

### Q24 (expert)
Why can an Arabic end-card line fit falsely?
Expected answer: The font fell back to a default; measure with the loaded font.
File: `end-cards.md`
