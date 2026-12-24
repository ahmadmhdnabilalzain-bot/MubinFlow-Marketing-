# Depth questions: design foundations

Depth review, unit D6. Half expert, a third selection.

### Q1 (selection)
Which spacing base fits a client already on GOV.UK-style 5 px tokens, and what
do you do with the pack's 4 px scale?
Expected answer: Map to their 5 px system; two scales in one file never agree.
The 4 px base is the default only when the client has none.
File: `space/spacing-scale.md`

### Q2 (expert)
Why must a fluid space value mix a rem part with the vw part?
Expected answer: So browser text-size settings still move it; vw alone ignores
them. Test at 200 per cent zoom [S12502].
File: `space/spacing-scale.md`

### Q3 (expert)
What did check-scale.mjs do with a clamp() padding and a 13px gap, run here?
Expected answer: Flagged the 13px gap as off-scale and ignored the clamp(), so
both ends of a clamp are checked by hand.
File: `space/spacing-scale.md`

### Q4 (selection)
A single long service page with one product: 12-column grid or one column? Why?
Expected answer: One centred column at 65ch with wide break-outs; the 12
columns add code with nothing to align.
File: `space/grids-and-widths.md`

### Q5 (selection)
A catalogue whose card count changes weekly: which grid, and which minmax?
Expected answer: Auto-fill card grid, repeat(auto-fill, minmax(min(100%,
16rem), 1fr)); auto-fill, not auto-fit, so a short last row does not stretch.
File: `space/grids-and-widths.md`

### Q6 (expert)
Which comes first, container width or measure, and what is the measure?
Expected answer: Measure first, 60 to 75 characters (Arabic 40 to 70, never
above 75); the container follows it.
File: `space/grids-and-widths.md`

### Q7 (selection)
A card is used in a sidebar, a modal and a full page. Media query or container
query?
Expected answer: Container query, on the host with container-type: inline-
size; page structure still uses media queries.
File: `space/breakpoints-and-containers.md`

### Q8 (expert)
Why are device-named breakpoints (375, 768, 1440) wrong for production CSS?
Expected answer: Phones, folding screens and desktop windows land between
them; find breakpoints by resizing and noting where the layout breaks.
File: `space/breakpoints-and-containers.md`

### Q9 (expert)
What trap breaks a container-query host?
Expected answer: A shrink-to-fit host has no inline size from outside and
collapses; give it a width from a grid cell or inline-size.
File: `space/breakpoints-and-containers.md`

### Q10 (selection)
A dense dashboard for a finance client: fluid or fixed type, which ratio?
Expected answer: Fixed list of sizes, ratio 1.125; fluid headings drift
between devices and testers cannot name a size.
File: `type/type-scales.md`

### Q11 (expert)
A 1.25 scale at 16 px gives 25 and 31.25 px. What do you ship?
Expected answer: The nearest pack-scale steps, 24 and 30; round to the step,
never to the maths.
File: `type/type-scales.md`

### Q12 (expert)
What does Utopia warn about clamp() type?
Expected answer: It can change the maximum size under user text zoom; test at
200 per cent before shipping [S12502].
File: `type/type-scales.md`

### Q13 (selection)
A page with two equally important actions (call and book): sticky bar with both?
Expected answer: No: a bar picks a winner. One primary in the bar, the second
in the page body.
File: `phone/thumb-zones-and-targets.md`

### Q14 (expert)
What is the WCAG 2.2 minimum pointer target and what does the pack use?
Expected answer: 24 by 24 CSS px with the spacing exception [S12503]; the pack
uses 44 px, 48 px for icon-only and one-thumb bars, a judgment.
File: `phone/thumb-zones-and-targets.md`

### Q15 (expert)
A close icon has a 44 px visual and a 16 px hit area. What is wrong?
Expected answer: The hit area is what counts; spacing and size are measured on
the target in the browser, not the drawing.
File: `phone/thumb-zones-and-targets.md`

### Q16 (selection)
A 12-page site with one service: deep menu or flat?
Expected answer: Flat, one level, 3 or 4 header links and 1 main action; two
levels and search only past about 30 pages or a catalogue.
File: `experience/architecture-and-flows.md`

### Q17 (selection)
A booking with 10 fields and a branch: one page or steps?
Expected answer: Steps, with progress, a way back that keeps entries, and ask
identity last; single page up to 7 fields.
File: `experience/architecture-and-flows.md`

### Q18 (expert)
Why rank fixes by users reached times severity times ease?
Expected answer: A footer link costs the same design effort as the checkout
field everyone sees; effort alone misorders fixes.
File: `experience/architecture-and-flows.md`

### Q19 (expert)
Is converting an OFL font to WOFF2 a modification?
Expected answer: A format change normally counts as modification, but WOFF and
WOFF2 can be made without it, so no rename is needed (OFL-FAQ 2.2, update8)
[S12500].
File: `fonts/licences-in-practice.md`

### Q20 (selection)
A site promises no third-party requests. Google Fonts link or self-hosted WOFF2?
Expected answer: Self-hosted WOFF2 with the OFL text in a licences folder.
File: `fonts/licences-in-practice.md`

### Q21 (expert)
Can an enhanced OFL font with added glyphs be sold alone?
Expected answer: No; it may be bundled inside a larger product, not sold by
itself (3.3) [S12500].
File: `fonts/licences-in-practice.md`

### Q22 (selection)
A bilingual product UI with a small budget: one family or two?
Expected answer: One family that carries both scripts (for example Inter with
IBM Plex Sans
Arabic); it halves the file budget.
File: `fonts/choose-by-register.md`

### Q23 (expert)
The client owns a print licence only for its brand font. What now?
Expected answer: Propose the nearest catalogue match and show both on a phone;
use the font on web only if the licence covers it.
File: `fonts/choose-by-register.md`

### Q24 (expert)
What is the phone check for any font pick?
Expected answer: Render price, phone number and the longest Arabic word at 360
px; readable at 16 px body or pick the next face.
File: `fonts/choose-by-register.md`
