# Questions: graphic-designer (senior bar)

Factual questions on the files added for the senior bar. The answer and
the file that holds it follow each question.

### Q1
What are the minimum and enhanced WCAG 2.2 pointer target sizes, and what
design size does the pack use?

Expected answer: 24 x 24 CSS px at AA (2.5.8, or a 24 px circle that touches
no other target); 44 x 44 px at AAA (2.5.5); design to 44 px for thumb targets
[S94][S95]. File: `wcag-22-design.md`

### Q2
Which WCAG 2.2 criterion makes a sticky bar a risk, and what is the fix?

Expected answer: 2.4.11 Focus Not Obscured (Minimum), AA: a focused part must
not be entirely hidden by author-placed content; make the bar non-sticky or
keep focus clear [S1]. File: `wcag-22-design.md`

### Q3
What does WCAG 2.2 criterion 2.5.7 require of a slider or swipe-only carousel?

Expected answer: Anything done by dragging must also work with a single
pointer without dragging (buttons or arrows) [S1]. File: `wcag-22-design.md`

### Q4
What does the pack ask a developer to build for reduced motion?

Expected answer: A `prefers-reduced-motion: reduce` branch that replaces
slides, zooms and parallax with a fade or a still [S97][S96]. File:
`wcag-22-design.md`

### Q5
What reflow width does WCAG 2.2 name, and what scrolling must not be needed?

Expected answer: 320 CSS px wide; no two-dimensional scrolling for vertical
content, except data tables, maps and similar [S1]. File: `responsive-
layout.md`

### Q6
How does the pack choose breakpoints, and what is the default set?

Expected answer: By content (line length past about 75 Latin characters or a
stretched layout), then check devices; defaults 360, 768, 1024, 1440 px. File:
`responsive-layout.md`

### Q7
Which CSS tools does the designer ask for to serve both directions and fluid
type?

Expected answer: Logical properties (margin-inline, padding-inline) [S98],
clamp() for fluid type [S102] and container queries for components [S99].
File: `responsive-layout.md`

### Q8
What layout shift target does the pack use, and what in the design helps meet
it?

Expected answer: 0.1 or less at the 75th percentile [S100]; fixed image aspect
ratios in the markup. File: `responsive-layout.md`

### Q9
What are the steps from requirement to high fidelity for a new page?

Expected answer: Job sentence, content list, flow with errors, cut steps, grey
wireframes at 360 in both languages with real copy, states, Arabic from the
same grid, prototype of the main path, usability check, then high fidelity.
File: `flows-and-wireframes.md`

### Q10
Which two WCAG 2.2 level A criteria shape a form flow, and what do they
require?

Expected answer: 3.3.7 Redundant Entry (do not ask again for what was given)
and 3.2.6 Consistent Help (help in the same place across pages) [S1]. File:
`flows-and-wireframes.md`

### Q11
How many users does the pack test per group, and what share of problems do
they find?

Expected answer: Five per distinct group (Arabic and English readers, phone
and desktop are separate); about 85 per cent of problems; then fix and test
again [S92]. File: `usability-check.md`

### Q12
What are the layers of the heuristic review and what is its scale?

Expected answer: Ten usability heuristics [S91]; each issue rated 0 to 4
[judgment]; every 3 or 4 needs a fix. File: `usability-check.md`

### Q13
What can the agent not do in a usability test, and what must it say?

Expected answer: Recruit or watch real people. It runs blind model visitors,
says models ran it, never that people tested it, and writes 'heuristic review
only' when no run was made. File: `usability-check.md`

### Q14
What is the order of evidence before a layout is redrawn for conversion?

Expected answer: Funnel numbers, then heatmaps and scroll maps, then
recordings, then form analytics, then a blind-visitor test; then a one-variable
hypothesis. File: `cro-aware-layout.md`

### Q15
How many sessions does the pack want before reading a heatmap as a pattern?

Expected answer: Roughly 1,000 sessions on the page and device; fewer is an
anecdote [judgment]. File: `cro-aware-layout.md`

### Q16
Who owns test design and the verdict on a test, and what does the designer
supply?

Expected answer: The cro-specialist and the measurement pack; the designer
supplies variants that differ in one field, with name, screenshot, hypothesis
and stop rule. File: `cro-aware-layout.md`

### Q17
What rule does the pack set for accept and reject buttons on a consent banner?

Expected answer: Same size, style and contrast, side by side, one tap each;
nothing pre-ticked; nothing loads before choice other than necessary storage.
File: `consent-and-disclosure-design.md`

### Q18
Which pack decides which consent standard applies to a client?

Expected answer: The compliance pack (cookies-and-tracking.md and data-
protection.md); the designer draws it and never claims compliance. File:
`consent-and-disclosure-design.md`

### Q19
Who must confirm that rejecting consent really stops the tags?

Expected answer: `packages/task-visitor` with the network log on.
The client releases anything public. File: `consent-and-disclosure-design.md`

### Q20
What is the pack's rule for the Arabic string in a button and its width?

Expected answer: Arabic is written by the copywriter, not translated; design
for the longer string with about 30 per cent spare width. File: `ux-writing-
and-hierarchy.md`

### Q21
What is the rule for placeholders and labels?

Expected answer: A placeholder is an example, never the label; the label sits
above the field and stays visible. File: `ux-writing-and-hierarchy.md`

### Q22
What are the micro-interaction duration bands in the pack?

Expected answer: Feedback 100 to 200 ms; small movement 150 to 250 ms; large
movement 250 to 400 ms; over 500 ms feels slow on a phone [judgment]. File:
`micro-interaction.md`

### Q23
What must a motion specification list for each moving part?

Expected answer: Name, trigger, what moves, from and to values, duration,
easing, delay, loop, reduced-motion alternative, file format, weight cap and
Arabic variant. File: `micro-interaction.md`

### Q24
Why must Arabic text not be live inside a Lottie or animated per letter?

Expected answer: Per-character animators remove shaping context and letters
fall apart; use outlines or animate whole words and lines. File: `micro-
interaction.md`

### Q25
What versions does the pack use for a design system and what is the rule for
old ones?

Expected answer: Major (breaks assets), minor, patch, with a changelog; the
old version is kept for one cycle for live campaigns; deprecation has a
replacement and a date. File: `design-system-governance.md`

### Q26
What detach rate signals a gap in a component library?

Expected answer: About 10 per cent of components detached or overridden in
recent work [judgment]. File: `design-system-governance.md`

### Q27
Which Figma plans can publish variables to a team library and use Dev Mode?

Expected answer: Professional, Education, Organization, Government and
Enterprise plans; variables themselves work on all plans [S101][S103]. File:
`design-system-governance.md`

### Q28
What text-in-image habit does the front-end file refuse, and what replaces it?

Expected answer: A headline baked into a photo; use live text over a light
image with a checked scrim. File: `front-end-literacy.md`

### Q29
What does the agent do about Figma Dev Mode and browser developer tools?

Expected answer: It has neither; it writes the equivalent spec and `site_look`
returns the measurements. File: `front-end-literacy.md`

### Q30
How does the pack sort client feedback?

Expected answer: Fact error, brief change, evidence-backed objection, taste;
each has its own reply (fix, re-scope, re-open, ask what the change should
do). File: `present-and-defend-design.md`

### Q31
What evidence ranking does the rationale use?

Expected answer: Client data, a test, a published rule with source, a
benchmark, then judgment labelled as judgment. File: `present-and-defend-
design.md`

### Q32
In what order does the pack review a junior's work?

Expected answer: Message and first read, structure, type, colour, image,
Arabic beside English, details, then compliance and accessibility floors; no
polish notes before layers 1 and 2 pass. File: `art-direction-and-junior-
review.md`

### Q33
When is a checkpoint set and why?

Expected answer: At about 25 per cent of the time, on a rough layout, so a
wrong direction costs minutes. File: `art-direction-and-junior-review.md`

### Q34
What three-point estimate check does the pack use?

Expected answer: (best + 4 x likely + worst) / 6, with the likely value as the
plan [judgment]. File: `scope-and-estimate-design.md`

### Q35
What multipliers does the pack add for Arabic and for a regulated sector?

Expected answer: Plus 30 to 50 per cent on layout for a designed Arabic
version plus the automated Arabic meaning check; the sector adds compliance
review and waiting
of 1 to 3 working days [judgment]. File: `scope-and-estimate-design.md`

### Q36
When does the pack say a press check is needed?

Expected answer: When colour or finish is the point of the job or the run is
large; a short digital run with a signed proof may not need one [judgment].
File: `press-and-screen-on-site.md`

### Q37
What does the agent do about a press check it cannot attend?

Expected answer: Names the attendee and a stand-in, writes the check sheet,
and judges the photographs and measured numbers they return, saying it did not
see the sheet. File: `press-and-screen-on-site.md`

### Q38
What is tested first on an LED wall before the file is approved?

Expected answer: A test card on the real screen at the real distance: grey
ramp, brand colours, smallest text and safe area, day and night if outdoors.
File: `press-and-screen-on-site.md`

### Q39
A client runs a feed, a story and a wide display slot. How many designs
do you make, and how does each size come about?

Expected answer: One piece, made once; each placement's size comes by
reframing, cropping or extending that piece (re-composed for a strip),
never a new idea or design per platform.
File: `SKILL.md`
