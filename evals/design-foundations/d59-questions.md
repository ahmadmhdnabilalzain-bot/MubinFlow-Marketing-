# Vendor-read questions (D59)

### Q1 [expert]
A hero must fill the phone screen. Which unit, and why not `vh`?

Expected answer: `dvh` follows the browser bars as they show and hide; `svh` is
the safe minimum. Plain `vh` equals `lvh` (the large viewport) and can sit
under the bars [S17802].
File: `space/widths-and-dimensions.md`

### Q2
What are Android's width classes, and where does a phone fall?

Expected answer: compact below 600 dp, medium 600 to 839, expanded 840 to
1199, large 1200 to 1599, extra large 1600 up; a phone in portrait is compact
(99.96 percent) [S17800].
File: `space/widths-and-dimensions.md`

### Q3 [expert]
How does the browser choose a file from `srcset` and `sizes`?

Expected answer: it takes the first true condition in `sizes` for the slot
width, then picks the `srcset` file of matching width; so `sizes` must
describe the real slot [S17801].
File: `space/widths-and-dimensions.md`

### Q4
How many people does an open card sort need?

Expected answer: at least 15; a counted study 30 to 50; validate with a tree
test, not a closed sort [S17803].
File: `experience/architecture-and-flows.md`

### Q5
Where may a hamburger menu be used?

Expected answer: on small screens; on a desktop the navigation stays visible
[S17804].
File: `experience/architecture-and-flows.md`

### Q6 [expert]
What does the Google Fonts API let a logo page do to cut bytes?

Expected answer: `text=` with the exact characters, up to 90 percent smaller;
set `display` and do not leave it at auto [S17806][S17807]. Self-hosting
remains the production default.
File: `fonts/licences-in-practice.md`
