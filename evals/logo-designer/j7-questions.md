# Questions: logo-designer, unit J7 (mark in use, risk, type, colour)

Technical questions only (4gs). Keys give the file and source. Level
tags: (expert) is interviewer depth; (selection) asks which approach and
why not the others. Paths are under `skills/logo-designer/library/j7/`.

### J1 What contrast ratio does WCAG ask of normal text and of large text?
4.5:1 for text, 3:1 for large-scale text. `colour-meaning.md` [S8300].

### J2 Are logotypes held to the text contrast rule? Why test them anyway?
No, text that is part of a logo has no contrast requirement; so the
ratio is only a screen, and a sign needs a field test.
`signage-and-livery.md` [S8300].

### J3 What is the range of a contrast ratio?
1:1 (same colour) to 21:1 (black on white). `colour-meaning.md` [S8300].

### J4 (expert) Which sRGB linearising threshold does WCAG 2.2 use?
0.04045; before May 2021 it was 0.03928, with no practical effect on the
results. `scripts/mark-checks.mjs` [S8300].

### J5 What contrast do graphics needed to understand content need?
3:1 against adjacent colours (non-text contrast). `colour-meaning.md`
[S8301].

### J6 Abu Dhabi: how much of a sign may a phone number or website cover?
At most 10 per cent of the sign area; it may be 2D. `signage-and-livery.md`
[S8307].

### J7 Which sign types may be lit from outside under version 5.0?
Only 3D without background, and banners. Others are lit from inside.
`signage-and-livery.md` [S8307].

### J8 What is the greatest height of a horizontal sign's zone, and when
does the sign go on the fascia?
1 m maximum for the zone; on the fascia when the fascia is 80 cm or more.
`signage-and-livery.md` [S8307].

### J9 What is the area cap for a projecting sign and how far may it stand
from the wall?
0.56 m2 (75 x 75, 85 x 65 and 100 x 50 cm are the examples); up to 15 cm
from the wall, up to 15 cm thick. `signage-and-livery.md` [S8307].

### J10 (expert) A fascia zone is 6 m wide and 0.9 m high. Which lockup and why?
Ratio about 6.7 to 1: a horizontal lockup. A stacked lockup would be 0.9 m
tall and about 1.3 m wide and use a fifth of the width.
`signage-and-livery.md`.

### J11 (expert) Letter height for a shop sign read at 25 m?
And what moves it?
About 208 mm (25 mm per 3 m, judgment); Arabic 20 per cent more; the sign
maker's figure governs. `signage-and-livery.md`, `scripts/mark-checks.mjs`.

### J12 How far does a car at 60 km/h travel in 3 seconds?
50 m. `signage-and-livery.md`, `scripts/mark-checks.mjs letter` and
`glance`.

### J13 (expert) Why is window perforated film a trap for a mark?
It reads softer from outside; thin strokes and small Arabic vanish; test a
sample from the film maker. `signage-and-livery.md` [judgment].

### J14 What are the two things a mock-up must not do?
Flatter one route with a better scene, and rescue a mark that fails the
size test sheet. `mockups.md`.

### J15 A free mock-up set: what must be checked and kept?
Its licence: use in client work and any link-back; keep the licence page
with the file. `mockups.md`.

### J16 (selection) A client cannot picture a sign. Which scene?
A photographic scene of the real frontage, with no other brand in it.
Not a flat card (hides scale), not a render (a day to build), not a
printed sample (money for a mark that may change). `mockups.md`.

### J17 What two figures does a sonic logo's first test say, and why a phone?
1 to 3 s starting length [judgment]; test on the worst speaker because a
phone speaker carries little below about 300 Hz [judgment]. `sonic-logo.md`.

### J18 What integrated loudness is the EBU R 128 target?
-23.0 LUFS; 1.0 LU where not practical, 0.2 LU QC (a broadcast
convention). `sonic-logo.md` [S8308].

### J19 (expert) A sting read -28.6 LUFS, -27.1 dBFS. After `loudnorm`?
To -23 and to -16: what were the loudness and the peak?
-23.0 LUFS with -21.5 dBFS; -16.0 LUFS with -14.5 dBFS. A platform sets
its own target: ask on the day. `sonic-logo.md`.

### J20 (selection) One shop, a podcast, no video: which audio form?
Sonic logo, jingle, sound palette or a voice sign-off?
A voice sign-off, perhaps with a short motif; a jingle and a palette cost
more than the shop returns; a long sonic logo has no touchpoint.
`sonic-logo.md`.

### J21 Where does the tagline sit, and what goes first at small size?
In its own artwork, never part of the mark; it is dropped first, so the
small master has none. `naming-and-tagline-lockups.md`.

### J22 (expert) Qamar, Kamar, قمر, and Dhahab against ذهب?
What does the skeleton do, and what did the Dhahab pair prove?
All reduce to `kmr`, so they are one name for a search. Dhahab and ذهب
both give `dhb`; the Arabic dhal and heh must not collapse as a Latin
"dh" (a fixed fault). `naming-and-tagline-lockups.md`,
`scripts/mark-checks.mjs`.

### J23 Which Nice classes are goods and which are services, and where
do coffee beans, a café and a shop sit?
1 to 34 goods, 35 to 45 services; beans 30, café 43, retail 35.
`trade-mark-search.md` [S8302][S8305].

### J24 What does a UAE designer's screen claim, and what does it never claim?
It records what was looked at, where and when; it never claims clear,
available, unique or registrable, and it says the register was not
searched. `trade-mark-search.md`.

### J25 (expert) Who may search the UAE register, and is it compulsory?
Anyone, by class, for the prescribed fee; searching before filing is normal
and not mandatory. `trade-mark-search.md` [S8305].

### J26 How long to oppose a published mark, and to appeal a refusal?
30 days each. `trade-mark-search.md` [S8305].

### J27 (expert) Name three absolute grounds that touch design.
Flags and state emblems, religious symbols, and the words "Concession",
"Registered" or "Copyright" (also names without consent, descriptive
words). `trade-mark-search.md`, `cultural-review.md` [S8305].

### J28 (expert) When did the UAE join Madrid; when did the law start?
28 December 2021; Federal Decree-Law No. 36 of 2021, in force 2 January
2022. `trade-mark-search.md` [S8305][S8306].

### J29 Which kinds of mark does the UAE law list beyond words and logos?
3D, colour, sound, scent, hologram, position and motion marks.
`sonic-logo.md`, `trade-mark-search.md` [S8305].

### J30 (selection) Final mark, retail brand: which depth of screen?
Knockout, class sweep or the agent's register search?
Class sweep from us plus the agent's register search, which is the
client's step. A knockout is for routes only. `trade-mark-search.md`.

### J31 (expert) Why never ship a raw generated image or raw trace as the logo?
No clean construction, unclear author (UAE position not found [unverified]),
unknown look-alike risk, malformed Arabic; a raw trace keeps all. A symbol
from our model is made a clean vector master and the letters are code.
`ai-marks.md`.

### J32 What must the AI record hold?
Tool and version, date, prompt, outputs viewed, ideas taken, steps drawn by
hand, the terms page and date. `ai-marks.md`.

### J33 (selection) A heritage client says "no AI". Which route?
Letters only (wordmark or monogram) drawn by code, with the record line
"no generative tool used". Not "AI for colour only": the client's rule
decides. `ai-marks.md`.

### J34 Name the seven lenses of the cultural review.
Language, barred symbols, shapes read as something else, calligraphy,
figures, colour in context, sector rules. `cultural-review.md`.

### J35 (expert) What does the four-version sheet show?
What does it show that the normal view does not?
Rotated, mirrored, flipped and one-colour versions expose hidden readings
and direction; the mirror differed in 28.6 per cent of pixels for the
test mark. `cultural-review.md`.

### J36 (expert) Colour blindness share; what do red and green at 1.15 mean?
About 1 in 12 men (8 per cent) and 1 in 200 women [S8309]; the red and
green are one grey to those who cannot tell hue, so add a luminance step.
`colour-meaning.md`.

### J37 (selection) A challenger bakery and a dental clinic: palettes?
Which palette approach suits each, and why?
Bakery: sector-opposed palette only if it passes contrast and one-colour
tests. Clinic: sector-conventional palette with a luminance step. Not a
meanings chart for either. `colour-meaning.md`.

### J38 (expert) What does `validate()` returning 0x28 mean, and the fix?
0x8 wrong contour direction plus 0x20 missing extrema; `correctDirection()`,
`addExtrema()`, `round()` gave 0x0. `custom-typeface.md` [S8312].

### J39 (expert) Name the Arabic shaping features a font needs.
`isol`, `init`, `medi`, `fina` for forms; `rlig`, `calt` for ligatures and
alternates; `curs` for joins; `mark`, `mkmk` for marks. `custom-typeface.md`
[S8317].

### J40 (selection) Five-letter name, small budget: lettering or font?
Custom lettering, a custom display font or a custom family?
Custom lettering of the name; a licensed face for copy. A font is 200
glyphs for a five-letter need. `custom-typeface.md`.

### J41 What does `--export-text-to-path` do and what did `pdffonts` show?
Turns text into outlines so no font is needed; `pdffonts` listed none.
`tools-open-vector.md` [S8316].

### J42 (expert) Potrace on 30 specks: effect of `-t 2`, `-t 20` and `-a 0`?
`-t 2`: 32 paths, 171 segments; `-t 20`: 2 paths, 21 segments;
`-a 0`: 385 segments, a heavier angular file. `tools-open-vector.md`.

### J43 Which format keeps a font source readable by any editor?
UFO: a folder of plain files, human readable and application independent
[S8313]. `custom-typeface.md`.

### J44 Which licence is the common open font choice, since when?
SIL Open Font License 1.1, unchanged since 2007 [S8314].
`custom-typeface.md`.
