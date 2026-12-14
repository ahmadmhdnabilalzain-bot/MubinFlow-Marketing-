# Depth questions: design foundations, unit D41

Sources are in sources.md (S16000 to S16011).

### Q1 (expert)
Which `env()` values separate a layout that jumps from one that
doesn't as browser bars move?
Expected answer: `safe-area-inset-*` is live; `safe-area-max-inset-*`
is the static maximum with bars retracted; use max for stable layout.
File: `phone/safe-areas-and-viewport.md`

### Q2 (selection)
A booking form with a fixed submit bar on a short one-field screen:
keyboard behaviour?
Expected answer: `interactive-widget=resizes-content` so the bar stays
above the keyboard; the default for long forms plus scroll-into-view.
File: `phone/safe-areas-and-viewport.md`

### Q3 (expert)
Does `user-scalable=no` stop zoom on iOS?
Expected answer: iOS 10 and later ignore it by default; it still harms
low-vision users and fails the 2 times scaling WCAG asks for.
File: `phone/safe-areas-and-viewport.md`

### Q4 (expert)
What does `inputmode="numeric"` guarantee?
Expected answer: Only a digit keyboard; it enforces no validity. Use the
matching input type to require data.
File: `phone/forms-and-keyboards.md`

### Q5 (selection)
A UK-style quote with six fields against a local AC repair client.
Form or button?
Expected answer: A call and WhatsApp button first for fast-answering
local service; a short form second.
File: `phone/forms-and-keyboards.md`

### Q6 (expert)
WCAG 2.5.8 target size: floor and exceptions?
Expected answer: 24 by 24 CSS px, except spaced targets, inline text and
equivalents; the pack's 44 and 48 px are judgment.
File: `phone/forms-and-keyboards.md`

### Q7 (selection)
A price table of 20 rows to compare plans on a phone.
Expected answer: Sticky first column with horizontal scroll and an edge
shadow, not cards, because columns are compared.
File: `phone/desktop-to-phone.md`

### Q8 (expert)
Which four overrides must content survive under WCAG 1.4.12?
Expected answer: Line height 1.5, paragraph spacing 2, letter spacing
0.12 and word spacing 0.16 times the font size.
File: `type/measure-leading-tracking.md`

### Q9 (selection)
`balance` or `pretty` for a 3-line heading and a 200-word paragraph?
Expected answer: `balance` for the heading; `pretty` for the body.
File: `type/measure-leading-tracking.md`

### Q10 (expert)
`font-size-adjust: from-font` against `size-adjust`: which for an
Arabic pair?
Expected answer: `size-adjust` on the Arabic face for a chosen
pair; `from-font` to keep the first face's size across fallbacks.
File: `type/arabic-latin-pairing.md`

### Q11 (selection)
Arabic leads for a UAE audience; Latin is the brand's. Size?
Expected answer: Arabic from its own phone table; Latin matched by the
alef-to-cap rule with +5 to +10 per cent for equal brands.
File: `type/arabic-latin-pairing.md`

### Q12 (expert)
What does `font-variant-numeric` do and how do you test a face?
Expected answer: Selects tabular, lining or old-style figures; test 1111
over 8888 for equal width.
File: `type/hierarchy-and-numerals.md`

### Q13 (selection)
Western or Arabic-Indic digits in a UAE price table?
Expected answer: Western by default; Arabic-Indic only when the brief
asks; one set per page and never within one number.
File: `type/hierarchy-and-numerals.md`

### Q14 (expert)
`optional` or `swap` for a decorative display face?
Expected answer: `optional`: extremely small block period and no swap,
so no late shift.
File: `type/variable-fonts-and-loading.md`

### Q15 (expert)
Can you change one axis in `font-variation-settings` alone?
Expected answer: No; all axes there must be redeclared; prefer the
dedicated properties.
File: `type/variable-fonts-and-loading.md`

### Q16 (selection)
Static or variable for a heading and body at two weights, Arabic?
Expected answer: Static; a variable Arabic file can outweigh two
statics.
File: `type/variable-fonts-and-loading.md`

### Q17 (selection)
Heuristic review or task test for a launch check?
Expected answer: Heuristic review before launch to find suspects; a task
test to know whether a fix worked; no user claim from a model panel.
File: `experience/heuristics.md`

### Q18 (selection)
A change to a live page's header only. Which review passes?
Expected answer: First glance, phone and Arabic passes.
File: `experience/senior-page-review.md`

### Q19 (expert)
Why do logical properties matter for Arabic?
Expected answer: Block and inline map to the writing mode, so one sheet
serves both directions; physical left and right stay out.
File: `space/rtl-mirroring.md`

### Q20 (selection)
Carousel in an Arabic page: mirror?
Expected answer: Yes, first slide at the right; logos, maps and time-axis
charts are not mirrored.
File: `space/rtl-mirroring.md`

### Q21 (expert)
Why can a label look low in an Arabic button with equal padding?
Expected answer: Ink centre differs from the line box centre by face
and string (Cairo about 2 px low at 16 px); add padding on the leaning
side.
File: `space/density-alignment-optical.md`

### Q22 (selection)
Which Latin faces are display-only on a phone?
Expected answer: Those whose table size is above 16 px or condensed:
Pacifico, Caveat, Dancing Script, Great Vibes, Bebas Neue, Anton.
File: `fonts/phone-sizes-latin.md`

### Q23 (expert)
A trust section for a local clinic page: what first?
Expected answer: Who, where, how to reach, price, proof, policy; real
review counts, no invented numbers or "certified" without a document.
File: `experience/feedback-and-trust.md`
