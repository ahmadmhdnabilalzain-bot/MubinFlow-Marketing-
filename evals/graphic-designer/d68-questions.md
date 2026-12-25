# Questions: graphic-designer (D68 depth reads)

Answers and files follow each question. Limits read 2026-12-14.

### Q4 (expert)
Where must the Android adaptive icon foreground sit, and why?

Expected answer: Layers are 108 dp; only the central 66 dp is never
clipped by a phone's mask, so key art stays inside it [S18704]. File:
`library/f1/sahaab-retouch-and-icons.md`

### Q5 (expert)
A printer says "Delta E under 3". Who sets that number?

Expected answer: Nobody standard: Delta E 2000 is the CIE formula
[S18700], the tolerance is agreed per job in writing. File:
`library/j10/marsa-card-proof-and-lettering.md`

### Q6 (selection)
A business card colour must match the website. Which value first and which
goes to the printer?

Expected answer: Set sRGB first, P3 after it as an enhancement
[S8634]; the printer gets CMYK for their profile, not P3. Not a soft
proof alone. File: `library/j10/marsa-card-proof-and-lettering.md`

### Q8
What is the minimum size for a link preview image?

Expected answer: At least 1200 x 630 px, under 8 MB [S18706]. File:
`library/f1/layout-craft.md`

### Q9 (expert)
Which Scribus export claims are unverified, and why?

Expected answer: PDF/X-3 steps beyond the test run; the Scribus pages
refuse automated reads [S18702]; ask the printer's preflight. File:
`library/f1/free-tool-route.md`

### Q10 (selection)
Free tools are installed at Inkscape 1.2.2. Do you use a 1.4 flag?

Expected answer: Current stable is 1.4.4 [S18701]; check
`inkscape --help` for the flag first and record the version. File:
`library/f1/free-tool-route.md`

### Q11
What width does Instagram keep for a feed photo, and what ratios?

Expected answer: Up to 1080 px wide, ratio 1.91:1 to 3:4; larger files
are sized down, other ratios cropped [S18707]. File:
`playbooks/social-carousel.md`
