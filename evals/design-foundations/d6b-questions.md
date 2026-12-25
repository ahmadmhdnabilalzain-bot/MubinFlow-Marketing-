# Depth questions: design foundations, second pass

Depth review D6, second pass. Two thirds expert, a third selection.

### Q1 (expert)
Which test widths come from the device list read today?
Expected answer: 320, 360, 390, 430, 768, 834, 1024 (Playwright 1.63.0 device
list, 2026-12-14).
File: `space/widths-and-dimensions.md`

### Q2 (expert)
Image slot of 358 CSS px: 2x width?
Expected answer: 716 px.
File: `space/widths-and-dimensions.md`

### Q3 (selection)
A client's design system disagrees with a table value. Winner?
Expected answer: Theirs; say so in the file.
File: `space/widths-and-dimensions.md`

### Q4 (expert)
How is the phone body size derived?
Expected answer: Smallest pack-scale step whose x-height reaches 8 CSS px,
never under 16 px; computed from measured metrics, not rendered.
File: `fonts/phone-sizes-arabic.md`

### Q5 (selection)
Katibeh's table size is 30 px. Use it for body?
Expected answer: No; display faces are titles of four words or fewer.
File: `fonts/phone-sizes-arabic.md`

### Q6 (expert)
What does lead set mean?
Expected answer: The font's line box is over 1.6 em, so write line-height
(Arabic 1.7, Latin 1.5).
File: `fonts/phone-sizes-arabic.md`

### Q7 (selection)
Variable or static for a family in two weights?
Expected answer: Static; variable pays from three or more weights; count the
WOFF2 bytes.
File: `fonts/catalogue-latin-sans.md`

### Q8 (expert)
A subset of a Reserved-Font-Name family?
Expected answer: Rename it or keep the original bytes.
File: `fonts/catalogue-latin-sans.md`

### Q9 (expert)
Are Fits and Fails lines a promise?
Expected answer: No; judgment from rendering; test the client's strings.
File: `fonts/catalogue-latin-sans.md`

### Q10 (selection)
Placeholder-only labels: allowed?
Expected answer: No; they vanish on typing; label above fields.
File: `interface/buttons-and-forms.md`

### Q11 (expert)
One long form or steps for 10 fields?
Expected answer: Steps from 8 fields, with progress shown.
File: `interface/buttons-and-forms.md`

### Q12 (expert)
Radios or select for 4 options?
Expected answer: Radios; select past about 7.
File: `interface/buttons-and-forms.md`

### Q13 (expert)
What focus ring spec?
Expected answer: 3 px ring offset 2 px, 3:1 against the ground, on :focus-
visible.
File: `interface/colour-roles-dark-focus.md`

### Q14 (expert)
A brand colour fails 4.5:1 as text on white. Fix?
Expected answer: Darken it for text; keep the brand tone for fills (3:1
[S12516]).
File: `interface/colour-roles-dark-focus.md`

### Q15 (selection)
Dark mode: invert?
Expected answer: No; build from roles and check contrast (pure black is
allowed).
File: `interface/colour-roles-dark-focus.md`

### Q16 (expert)
Table on a phone: how?
Expected answer: Stack each row below 640 px or fix the first column with
marked scroll; never under 14 px.
File: `interface/navigation-cards-tables.md`

### Q17 (selection)
Cards or rows for 40 items to compare?
Expected answer: Rows with filters.
File: `interface/navigation-cards-tables.md`

### Q18 (expert)
Infinite scroll safe middle?
Expected answer: A load more button.
File: `interface/navigation-cards-tables.md`

### Q19 (selection)
Skeleton or spinner for a known layout over 1 s?
Expected answer: Skeleton; spinner for unknown waits under about 3 s.
File: `interface/modals-and-states.md`

### Q20 (expert)
Toast or inline for a field error?
Expected answer: Inline, which stays until fixed.
File: `interface/modals-and-states.md`

### Q21 (expert)
Where must focus go when a modal closes?
Expected answer: Back to the opener.
File: `interface/modals-and-states.md`

### Q22 (expert)
Border and shadow on one surface?
Expected answer: Never both.
File: `interface/icons-shadows-radii-borders.md`

### Q23 (expert)
Which icons mirror in RTL?
Expected answer: Direction-bearing arrows, back, send; not clocks, logos,
media controls.
File: `interface/icons-shadows-radii-borders.md`

### Q24 (selection)
Dense data table: border or shadow?
Expected answer: Border.
File: `interface/icons-shadows-radii-borders.md`

