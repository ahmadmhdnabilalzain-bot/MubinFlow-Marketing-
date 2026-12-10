# Questions: graphic-designer (new frameworks)

Factual questions on the frameworks added in this round. The answer
and the file that holds it follow each question.

### Q1
What is the rule for icons and labels?

Expected answer: One icon family per client; an icon carries a label
unless the whole audience knows it; meaningful icons need a text twin
and 3:1 contrast [S1]. File: `visual-language.md`

### Q2
How is a visual metaphor tested?

Expected answer: State it as "X is shown as Y because Z"; show it for
three seconds to someone outside the project; if they do not say
something close, use the literal image. File: `visual-language.md`

### Q3
What goes in every font stack on the web, and why?

Expected answer: A brand font, an approved substitute and at least
one generic family, because no font is guaranteed to be present [S70].
File: `font-governance.md`

### Q4
When a design tool lacks the brand font, what is the order of action?

Expected answer: Use the signed-off substitute; test the longest real
headline in both scripts; export finals from the licensed font; record
the substitution as an open item. File: `font-governance.md`

### Q5
What must be true of a screenshot before it is used?

Expected answer: Approved by the client, with product version and
date; a demo account with no real data; labels and figures exact;
checked against the live product on the export day. File:
`product-interface.md`

### Q6
When is a device frame wrong?

Expected answer: When it is of a different device from the product, or
when it shrinks the interface below legible size; use the platform
owner's frame and read its terms. File: `product-interface.md`

### Q7
How many callouts on one graphic, and what must a label use?

Expected answer: At most three, numbered in reading order; the
product's own term. File: `callouts-comparisons.md`

### Q8
What makes a comparison graphic fair?

Expected answer: Same unit, period, scope and conditions; same visual
weight; zero-based bars; dated source on the graphic; named
competitors only if cleared by `compliance`. File:
`callouts-comparisons.md`

### Q9
How many words may a cover carry, and what is it not to do?

Expected answer: Three to five words (four in Arabic); do not repeat
the title; keep clear of overlays and grid-crop edges. File:
`covers-thumbnails.md`

### Q10
What does a cover test change?

Expected answer: One variable only, same video and title; a winner is
read on taps and early watch time, never below the sample
`measurement` sets. File: `covers-thumbnails.md`

### Q11
What three questions come before a layout for a big screen?

Expected answer: Distance, dwell time, sound (assume off); record the
answers or the assumption. File: `screens-at-distance.md`

### Q12
What amount of content fits under 5 seconds, and what 5 to 10?

Expected answer: Under 5 seconds one image or number, at most five
words; 5 to 10 seconds one message, one support line, one action.
File: `screens-at-distance.md`

### Q13
When is a real photograph needed instead of a cut-out?

Expected answer: Fine, semi-transparent or reflective detail; a
setting change that alters belief; any placement that is a claim of a
real product, place or result. File: `cutouts-and-masters.md`

### Q14
What are TIFF's limit and proper use?

Expected answer: A wrapper for raster encodings with a 4 GB limit in
standard form [S67]; for print vendors and archival masters with a
named ICC profile; never social or web. File: `cutouts-and-masters.md`

### Q15
What are the four brand-presence levels?

Expected answer: Quiet, Signed, Present, Dominant; one per asset,
recorded; Dominant is reserved. File: `brand-presence.md`

### Q16
Which levels suit a creator-style reel and a cold-reach banner?

Expected answer: Quiet for the reel; Present for the banner, brand in
the first frame. File: `brand-presence.md`

### Q17
Which animation units keep Arabic joins safe, and which break them?

Expected answer: Animate by whole word or line; per-character
animators, letter delays and typewriter effects remove the
neighbouring-letter context the shaping engine needs, leaving
isolated forms [S27]. Stagger by word, right to left. File:
`arabic-in-motion.md`

### Q18
What is the pass line for testing an animation tool with Arabic?

Expected answer: Five test strings (four forms, lam-alef, dots,
vowelled, mixed with Latin and European digits) at 24, 48 and 96 px
through fade, slide, word stagger and mask wipe; every string passes
every check at every size; one broken join fails the effect. Result
is "to measure in the first real job". File: `arabic-in-motion.md`

### Q19
How should a stretch (kashida) animation be built?

Expected answer: Lengthen at most one join, the baseline stroke, on an
outlined shaped word; tatweel has a fixed width and gives jumps [S20].
File: `arabic-in-motion.md`

### Q20
What are the three routes to an Arabic wordmark and the rule for
choosing one?

Expected answer: Typeset, customised, custom or calligraphic; take
the lowest route that passes the 24 px test and move up only when a
blind test of five people mistakes the mark for another brand. File:
`arabic-lettering-systems.md`

### Q21
What happens when a variable font is asked for a weight outside its
range, and what does the pack say about interpolating a wordmark?

Expected answer: The value is clamped to the font's minimum or
maximum [S71]; a hand-drawn wordmark is drawn as separate masters,
not interpolated [judgment]. File: `arabic-lettering-systems.md`

### Q22
Why does matching x-height fail for pairing Arabic with Latin, and
what replaces it?

Expected answer: Arabic has no capitals and runs from the baseline
and alef; match stroke character, then weight by colour (squint
test), then align baseline and alef to cap height; set line height
per script [S20]. File: `arabic-lettering-systems.md`

### Q23
What is the difference between a kit and a template system, and how
many masters does a kit start with at most?

Expected answer: A kit serves one campaign and lives for weeks; a
template system is the client's permanent set. Up to 12 masters
[judgment]. File: `build-a-modular-kit.md`

### Q24
What is the stress test for a kit?

Expected answer: Five copy variants at longest and shortest in both
languages across every format; nothing overflows, collides with the
lock layer or fails contrast. File: `build-a-modular-kit.md`

### Q25
A kit's longest real Arabic headline runs over the field limit. What
is the move?

Expected answer: Do not shrink below the type-size floor; the
Copywriter shortens the line; re-run the stress test. File:
`build-a-modular-kit.md`

### Q26
Where must varnish, foil and spot UV stay off a dieline, and why?

Expected answer: Off the glue area, or the glue fails [judgment];
dieline sits on a locked spot layer that does not print. File:
`packaging-and-finishing.md`

### Q27
What is the proofing ladder and which rung is the only proof of foil?

Expected answer: Screen proof, digital proof, white mock-up, printed
sample with finishing, press check; the printed sample with the
finish proves foil, emboss and spot UV. File:
`packaging-and-finishing.md`

### Q28
Which pack owns halal, conformity marks and bilingual label rules,
and what does the designer do first?

Expected answer: `compliance`; ask for signed label text and the
rules for the product before artwork and reserve the space. File:
`packaging-and-finishing.md`

### Q29
What are the printer's ten questions, and what is the default when
the printer does not reply?

Expected answer: Trim and bleed, safe margin, PDF flavour, profile
and ink limit, spot handling, resolution, fonts, finish layers,
proofs, lead time; send PDF/X-4 with the paper's profile and say so
in the cover note. File: `prepare-print-files.md`

### Q30
When are Arabic fonts outlined in a print file?

Expected answer: Only after the text is final and shaped in an engine
that joins letters, with a live copy kept; the attested-usage check passes the
PDF text. File: `prepare-print-files.md`

### Q31
What UAE printer behaviour with spot colours does the pack cite?

Expected answer: A UAE printer states that it converts RGB and spot to
CMYK itself, so colour shifts [S18]; say so before artwork goes in.
File: `prepare-print-files.md`
