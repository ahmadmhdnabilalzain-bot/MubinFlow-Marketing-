# Questions: graphic-designer, unit F1, part 2 (image, layout, free tools)

Technical questions on the F1 files. Depth is in each heading: basic,
expert or selection (given a brief, which approach and why not the
others). The answer and the file that holds it follow each question.

### Q21 (basic)
What does the Figma Starter plan allow, and what should an agency do about it?

Expected answer: One team, one folder and three files at the time of reading
[S5114]; keep an export of any client kit (tokens as JSON, assets as SVG) in the
repository. File: `library/f1/tools-figma-depth.md`

### Q22 (basic)
What does auto layout wrap do, and what are the resize behaviours?

Expected answer: Wrap moves children to a new row or column when they no longer
fit [S5113]; children are fixed, hug contents or fill container. File:
`library/f1/tools-figma-depth.md`

### Q23 (basic)
Who can create multiple Canva Brand Kits?

Expected answer: People with the admin or brand designer role on paid plans
[S5125]. File: `library/f1/tools-canva-depth.md`

### Q24 (expert)
Give the FontForge start values for em size and the OpenType features an Arabic
text font needs, and why a wordmark is outlined instead.

Expected answer: Em 1000 units for CFF or 2048 for TrueType is a common start;
Arabic needs GSUB isol, init, medi and fina, ligatures and GPOS mark
positioning; a full text font takes weeks, so a wordmark is outlined finished
lettering [S5110][S5111]. File: `library/f1/tools-fontforge.md`

### Q25 (expert)
Set an icon grid and say which icons to mirror for right to left.

Expected answer: 24 px artboard, 20 px live area, one stroke (2 px) and one cap
and corner, keylines; draw the ten hardest icons first. Mirror back arrow, list
indent and send; do not mirror a clock, a logo or a tick. File:
`library/f1/iconography.md`

### Q26 (expert)
How is an eight-point star constructed, and what rule applies to religious text
on a pattern?

Expected answer: Two squares, one turned 45 degrees, from eight equally spaced
points on a circle in a square on a diagonal-and-midline construction; the
repeat unit is a square. Do not place Quran verses or divine names on a
repeating surface that is cut or folded. File: `library/f1/geometric-pattern.md`

### Q27 (basic)
Why is Multiply a poor choice for dark artwork in a mockup, and what is the fix?

Expected answer: Multiply loses dark artwork because darks darken the base
further; use a mask and a lift or place the art above the shade map with a
different blend. File: `library/f1/mockups.md`

### Q28 (basic)
What is the default PowerPoint slide size and the pack's minimum room-deck body
size?

Expected answer: 16:9 widescreen is the default [S5122]; body 24 pt and up,
nothing under 18 pt in a room deck [judgment]. File:
`library/f1/slide-design.md`

### Q29 (basic)
State the pack's email layout starting values: width, button height and the
right-to-left attributes.

Expected answer: Single column 600 to 640 px; buttons bulletproof, at least 44
px high, 16 px text; `dir="rtl"` and `lang="ar"` with right-aligned text and
mirrored column order. File: `library/f1/email-design.md`

### Q30 (expert)
A static sticker is 120,000 bytes at 512 x 512. What does the script
return, and what do you cut first for an animated one?

Expected answer: Exit 1 with 'over 100 KB' for static; for animated cut frames
or colours before cutting size, keeping a 1 to 2 second loop at 30 new frames
a second [judgment].
File: `scripts/asset-spec-check.mjs`, `library/f1/stickers.md`

### Q31 (selection)
A clinic wants three doctor portraits for a booking page; the room had mixed
lamps. Choose a retouch approach and say why not heavy frequency-separation
smoothing.

Expected answer: Correct white balance, spot repair, light curves dodge and
burn, one grade. A smooth plastic face breaks trust in a clinic and implies a
changed result; no outcome claims. File: `library/f1/retouching.md`,
`library/f1/sahaab-retouch-and-icons.md`

### Q32 (selection)
A 24 page bilingual brochure must be printed with a free budget. Pick the tool
and say why not Canva or Inkscape alone.

Expected answer: Scribus for layout (masters, styles, bleed, PDF/X), Inkscape
for icons, GIMP for photographs; Canva lacks baseline grids and press PDF
control; Inkscape is not a multi-page tool. Test Arabic shaping first; fall back
to a paid tool (needs the owner). File: `library/f1/tools-scribus.md`,
`library/f1/long-documents.md`

### Q33 (selection)
A seasonal coffee blend launches; choose the share image and say why not a
lifestyle photograph.

Expected answer: The bag cut out on a flat brand field with the name large: it
reads at 120 px in a chat list; a lifestyle photograph turns to mud at thumbnail
size. File: `library/f1/share-image-matrix.md`

### Q34 (selection)
A dense admin dashboard and a consumer app tab bar both need icons. Choose a
style for each and say why not the other.

Expected answer: Outline for the dense dashboard (small sizes, neutral); filled
for tab-bar selected states (strong at 16 to 20 px); filled in long lists feels
heavy and outline in a warm consumer tab bar can feel thin. File:
`library/f1/iconography.md`

### Q35 (selection)
A vehicle wrap proposal and an early packaging concept both need mockups. Choose
a type for each and say why not a 3D render for the second.

Expected answer: Perspective on a straight-on photo of the real vehicle; flat
dieline view for early packaging, because a 3D render costs time before
direction is agreed. File: `library/f1/mockups.md`

### Q36 (selection)
A luxury perfume box wants Gulf heritage. Choose the pattern use and say why not
a full-bleed lantern repeat.

Expected answer: A fine constructed geometric line as one foil border; the
lantern is the stock cliché and competes with the product. File:
`library/f1/geometric-pattern.md`

### Q37 (selection)
A roastery wants stickers for its customer chat. Choose mascot or logo, static
or animated, and say why not the others.

Expected answer: A mascot with a model sheet; logos are not forwarded; start
static or short loops under 500 KB, and keep the pack small (eight) so it can be
tested. File: `library/f1/stickers.md`

### Q38 (selection)
A board deck is sent ahead and a stage talk is next week. Choose the density of
each and say why not the same file for both.

Expected answer: Board deck: dense, read as a document at 12 to 14 pt, answer
first; stage deck: large type, few words, the speaker carries the detail. One
file fails both. File: `library/f1/slide-design.md`

