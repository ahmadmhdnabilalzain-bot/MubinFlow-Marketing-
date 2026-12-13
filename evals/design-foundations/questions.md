# Questions

Factual questions an agent must answer from the pack. A third are
expert depth.


### Q1
What are the pack's type sizes, in px?
Expected answer: 12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72.
File: `type/type-scales.md`

### Q2
Which ratio is the default for marketing sites, and what on phones?
Expected answer: 1.25 (major third) on desktop and 1.2 (minor third) on phones,
each result rounded to the nearest scale step.
File: `type/type-scales.md`

### Q3
What is the body-size floor on a phone and why?
Expected answer: 16 px. An input under 16 px makes Safari on iOS zoom the page
on focus; reading size on the web is 15 to 25 px.
File: `type/type-scales.md`

### Q4 (expert)
Give the clamp() for a step growing from 16 px at 360 px to 18 px at 1440 px,
and say what the units protect.
Expected answer: clamp(1rem, 0.9583rem + 0.1852vw, 1.125rem). Minimum and
maximum in rem so text-size settings work; never vw alone.
File: `type/type-scales.md`

### Q5 (expert)
At 16 px which is wider, 1ch of Inter or of Cairo, and what follows for a
measure rule?
Expected answer: Inter 10.09 px against Cairo 8.96 px. Set max-inline-size on
the element that owns the font so ch uses that face.
File: `type/measure-leading-tracking.md`

### Q6
State body leading for Latin and for Arabic.
Expected answer: Latin 120 to 145 per cent (1.5 default, 1.6 from 18 px).
Arabic about 0.2 more: 1.7 to 1.9.
File: `type/measure-leading-tracking.md`

### Q7
What letter-spacing does Arabic text get, and why?
Expected answer: 0, always. Joins carry the word shape; reset it on [lang=ar]
so a Latin tracking rule never leaks in.
File: `type/measure-leading-tracking.md`

### Q8 (expert)
List the four text-spacing overrides a layout must survive (WCAG 1.4.12).
Expected answer: Line height 1.5, letter spacing 0.12 em, word spacing 0.16 em,
paragraph spacing 2 times the font size. Fixed-height boxes fail first.
File: `type/measure-leading-tracking.md`

### Q9
Which digit set is the default for prices, phones and dates, and what is never
done?
Expected answer: Western digits by default; Arabic-Indic when the brief says.
One set per number and per page; never mix inside a number.
File: `type/hierarchy-and-numerals.md`

### Q10 (expert)
What is the dirham sign's code point, and can the measured fonts show it?
Expected answer: U+20C3, in Unicode 18.0 (16 September 2026, per tracking
pages). None of the 108 font files has it: write AED, or use an SVG.
File: `type/hierarchy-and-numerals.md`

### Q11 (expert)
State the size-adjust formula that pairs an Arabic face to a Latin one.
Expected answer: Arabic size-adjust = Latin cap ink height divided by Arabic
alef ink height. Inter with Cairo is about 101.5 per cent.
File: `type/arabic-latin-pairing.md`

### Q12 (expert)
Why restrict the Arabic face with unicode-range, and what was observed?
Expected answer: With the Arabic face listed first its own Latin glyphs
replaced the Latin font's (Reem Kufi). The range keeps each face to its script.
File: `type/arabic-latin-pairing.md`

### Q13 (expert)
Why does preload need care with split Arabic and Latin files?
Expected answer: Preload ignores unicode-range, so a preloaded file is fetched
even where the range would skip it. Preload only what the first screen needs.
File: `type/variable-fonts-and-loading.md`

### Q14 (expert)
When does one variable file beat statics, and which catalogue families are
static only?
Expected answer: Use variable for 3 or more weights or any wdth or opsz use.
Tajawal, Almarai and IBM Plex Sans Arabic ship static files.
File: `type/variable-fonts-and-loading.md`

### Q15 (expert)
Why is Noto Sans Arabic variable a poor first-view choice, with numbers?
Expected answer: 346 KB WOFF2 full and 222 KB Arabic-only, against Cairo
variable at 134 KB full and 57 KB per script. Budget: 2 families, 150 KB.
File: `type/variable-fonts-and-loading.md`

### Q16 (expert)
Is subsetting a webfont modification under the OFL, and what follows for an RFN
family?
Expected answer: Yes. A Reserved Font Name may then not be used: rename the
internal family, or serve the unmodified file.
File: `fonts/licences-in-practice.md`

### Q17
May a studio sell a pack made only of OFL fonts?
Expected answer: No. The font cannot be sold by itself; bundling it with
software is allowed, and the licence text travels with it.
File: `fonts/licences-in-practice.md`

### Q18
May an OFL font be used in a logo or on print and signage?
Expected answer: Yes, with no extra permission. Customise the letterforms so
the mark is distinctive.
File: `fonts/licences-in-practice.md`

### Q19
What licence do all catalogue families carry, and how was it read?
Expected answer: SIL Open Font License 1.1, read from each family's OFL.txt and
METADATA.pb in the Google Fonts repository.
File: `fonts/licences-in-practice.md`

### Q20
Name Arabic and Latin picks for a government-style site.
Expected answer: Arabic Noto Sans Arabic, Mada or Tajawal; Latin Public Sans or
Source Sans 3. Body 18 px, leading 1.6, three sizes.
File: `fonts/choose-by-register.md`

### Q21
Which Arabic and Latin pair fitted best in the tests, and why?
Expected answer: Lexend with Readex Pro (size-adjust 94.6 per cent):
overlapping designers, same colour and weights.
File: `fonts/pairings-tested.md`

### Q22
Beside Barlow 400, what weight of Changa avoids a heavy look?
Expected answer: Changa 300 to 350: its 400 looked much heavier than Barlow's
400.
File: `fonts/pairings-tested.md`

### Q23
Give page margins and gutters at base, 768 and 1024 px.
Expected answer: 16, 24 and 32 px.
File: `space/spacing-scale.md`

### Q24
How many grid columns at each width?
Expected answer: 4 columns below 768 px, 8 from 768 to 1023, 12 from 1024.
File: `space/grids-and-widths.md`

### Q25
State the container widths.
Expected answer: Container 1200 px, wide media 1440 px, reading column 65ch
(never over 90 characters); GOV.UK default 1020 px.
File: `space/grids-and-widths.md`

### Q26
Write the auto-fill card grid and its minimum card width.
Expected answer: repeat(auto-fill, minmax(min(100%, 16rem), 1fr)); 256 px
minimum.
File: `space/grids-and-widths.md`

### Q27
How are breakpoints chosen, and what is the default set?
Expected answer: Where the layout breaks. Defaults 640, 768, 1024, 1280, min-
width, designed at 360, checked at 320.
File: `space/breakpoints-and-containers.md`

### Q28 (expert)
When use container queries, and what trap does container-type inline-size
carry?
Expected answer: For components in several contexts; page structure uses media
queries. The host needs a width from outside or it collapses.
File: `space/breakpoints-and-containers.md`

### Q29
Which reflow sizes does WCAG 1.4.10 set?
Expected answer: 320 CSS px width for vertical scrolling content and 256 CSS px
height for horizontal.
File: `space/breakpoints-and-containers.md`

### Q30
How is an RTL page built so one stylesheet serves both directions?
Expected answer: dir on the html element, never in CSS; flow-relative CSS
(margin-inline-start, padding-inline, inset-inline-end, text-align: start).
File: `space/rtl-mirroring.md`

### Q31
How are phone numbers and Latin brand names isolated inside Arabic?
Expected answer: dir=ltr spans or bdi; unicode-bidi: isolate, not bidi-
override.
File: `space/rtl-mirroring.md`

### Q32 (expert)
What did the 2013 grip study find, and why treat it with care?
Expected answer: 49 per cent one hand, 36 cradled, 15 two hands; phones are
bigger now, so reach is smaller.
File: `phone/thumb-zones-and-targets.md`

### Q33
State the target sizes: WCAG minimum, recommended, web.dev, and the pack rule.
Expected answer: 24 px (with spacing exception), 44 px, 48 px about 9 mm; pack
44 minimum, 48 for primary actions.
File: `phone/thumb-zones-and-targets.md`

### Q34 (expert)
Which unit for a full-screen hero, and what do vh, svh and dvh mean?
Expected answer: min-block-size: 100svh. vh equals lvh (large viewport); svh is
the small one with bars shown; dvh follows the bars.
File: `phone/safe-areas-and-viewport.md`

### Q35
Which input attributes give a phone number keyboard and avoid type=number?
Expected answer: type=tel, inputmode=tel, autocomplete=tel, enterkeyhint=next.
type=number loses leading zeros and adds spinners.
File: `phone/forms-and-keyboards.md`

### Q36
Give the pack's field rules for a phone.
Expected answer: Label above and visible, 48 px high, 16 px font, 16 to 24 px
gap, correct autocomplete token, one column.
File: `phone/forms-and-keyboards.md`

### Q37
Quote the Baymard checkout figures.
Expected answer: Average checkout 5.1 steps and 11.3 form fields in 2024; most
sites need only 8. 31 per cent of sites lack inline validation.
File: `phone/forms-and-keyboards.md`

### Q38
What is the rule for primary buttons and loading states?
Expected answer: One primary button per view; 44 px minimum; loading keeps the
width, shows text and blocks a second press; transforms off under reduced
motion.
File: `interface/buttons-and-forms.md`

### Q39 (expert)
How far below the line-box centre does Arabic ink sit in a button, and how is
it fixed?
Expected answer: Cairo 'احجز الآن' about 0.125 em (2 px at 16 px) low; Inter
0.01 em. Add padding to the leaning side or use text-box trim; measure real
labels.
File: `space/density-alignment-optical.md`

### Q40 (expert)
What does text-box: trim-both cap alphabetic do, with the measured case?
Expected answer: It trims the box to cap height and baseline: a 16 px Inter
span became 11.64 px tall (0.728 em).
File: `space/density-alignment-optical.md`

### Q41
State the focus ring spec and the rule on outline: none.
Expected answer: 3 px solid, offset 2 px, 3:1 against control and page, via
:focus-visible; never remove outline without a replacement.
File: `interface/colour-roles-dark-focus.md`

### Q42
Give the dark-mode build rules.
Expected answer: Not pure black (#101318), text #e8eaee, lighten the accent,
color-scheme: light dark, elevation by lighter surface, recheck contrast.
File: `interface/colour-roles-dark-focus.md`

### Q43
When use a skeleton, a spinner or a progress bar?
Expected answer: Under 1 s nothing; 2 to 10 s skeleton for pages, spinner for
one module; over 10 s progress bar with an estimate.
File: `interface/modals-and-states.md`

### Q44
State the modal rules for dialogs.
Expected answer: Avoid modals on entry; use dialog.showModal(); autofocus the
first action; overscroll-behavior: contain; return focus; full-width sheet on
phones.
File: `interface/modals-and-states.md`

### Q45
State Hick's law, Fitts's law and the caution on Miller's.
Expected answer: Hick: decision time grows with choices. Fitts: time depends on
distance and size. Miller 7 plus or minus 2 is a rough memory limit, not a menu
cap.
File: `experience/heuristics.md`

### Q46
Give the response-time limits and the Core Web Vitals thresholds.
Expected answer: 0.1 s, 1 s, 10 s. LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th
percentile.
File: `experience/heuristics.md`

### Q47 (expert)
Which findings does check-scale.mjs treat as errors, and which as warnings?
Expected answer: Errors: text under 12 px, inputs under 16 px, targets under 24
px, Arabic tracking, removed focus. Warnings: off-scale type and space, targets
under 44.
File: `SKILL.md`
