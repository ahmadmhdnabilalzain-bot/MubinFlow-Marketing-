# Answers: colour-grading (questions)

Second part of `colour-grading.md`.

## Questions

### Q1: Which Resolve features need the Studio edition, and what does the
free edition cap?

Studio adds temporal and AI noise reduction, Dolby Vision and HDR10+
grading, and IMF and DCP output. The free edition edits and finishes
to UHD (3840 x 2160) at up to 60 fps; anything above 60 fps or above
UHD needs Studio. A 10-bit render is not listed as Studio only
[unverified]; deflicker is not named on the page [unverified]. Check
the edition before promising any of them.

Files read: skills/colour-grading/tools.md,
playbooks/resolve-node-finishing.md, sources.md.

### Q2: In what order do the serial nodes sit, and where is the look?

`balance`, `contrast`, `sat`, `skin` and other secondaries, then
`look`, last. The look is one node, strength by key gain, switchable,
so turning it off breaks nothing and the strict table still holds.

Files read: skills/colour-grading/playbooks/resolve-node-finishing.md.

### Q3: Which engine does `film_finish` use by default and what does it refuse?

A Blender engine. Resolve runs only where the host passes it (a GPU and
a Studio licence have been asked for, not given). The default refuses
a grade inside a mask (`local`) and skin protection in a look, by name.
FFmpeg is a draft engine for checking only, never delivered.

Files read: skills/colour-grading/tools.md, playbooks/secondary-grading.md,
frameworks/two-engines.md.

### Q4: (question text could not be separated from its answer; skip
this item)

Skipped, as the task says.

Files read: none.

### Q5: How far apart must subject and background be in the first frame,
and what caption contrast?

Subject luma against the background at least 15 points of range, or a
visible step in hue or saturation [judgment]; it must read in a 120
pixel thumbnail. Caption at least 4.5 to 1 against the graded wall
[S29].

Files read: skills/colour-grading/playbooks/hook-and-cover-frame.md.

### Q6: Which hexes do you give a designer, and from which frame?

From the graded master, as stills in BT.709 (sRGB for web), the three
reference frames (face, product, dark shot): a neutral white-point hex,
a black-floor hex, and three accent hexes measured from the graded
frame, not the brand sheet, with the saturation level. The brand-sheet
hex stays for logos and flat graphics; the graded-frame hex for
photographed product.

Files read: skills/colour-grading/playbooks/brand-across-media.md.

### Q7: What goes in the first frame of every set-up when you brief a shooter?

A grey card or colour chart, held for 3 seconds, in the light of the
shot; then a product swatch photographed in the same light; then a
frame with the talent's face in the final light.

Files read: skills/colour-grading/playbooks/brief-the-shooter.md.

### Q8: What do you keep and what do you skip in a same-day grade?

Keep skin, product, floor, ceiling and tags. Skip the optional proofs.
Two readings at most per shot; stored look at 0.8 [judgment]; cap 20
minutes for 3 shots, 45 for 10 [judgment]. Mark it "fast grade, v1" with
the skipped list; finish within 24 hours.

Files read: skills/colour-grading/playbooks/variants-and-same-day.md.

### Q9: What bit depth and codec do you ask for as the grade master?

A 10-bit 4:2:2 intermediate: ProRes 422 HQ or equivalent, made once
from the grade. H.264 or H.265 only as the upload copy. Generated
footage is usually 8-bit; a 10-bit master adds no detail but stops new
banding from the grade.

Files read: skills/colour-grading/frameworks/masters-and-spec.md.

### Q10: What contrast ratio for Arabic text and why?

7 to 1 for Arabic body-size captions and 4.5 to 1 for large Arabic
titles, because Arabic strokes thin at the joins and dots. This is
the agency's own stricter rule [judgment], not the W3C minimum of 4.5
(normal) and 3 (large) [S29].

Files read: skills/colour-grading/frameworks/arabic-and-bilingual.md.

### Q11: Which standards name the reference display and room, and what
could not be read?

ITU-R BT.1886 names the reference display EOTF for flat-panel HDTV
studio work, and BT.2035 the reference viewing environment. Only the
metadata pages were read: the gamma value (2.4 is unverified) and the
room figures were not read [unverified]. I work to practice: a dim
room, neutral grey walls, no glare [judgment].

Files read: skills/colour-grading/playbooks/calibration-and-viewing.md,
sources.md.

### Q12: Who runs a live look session, and what counts as an approval?

The Account Manager or the Creative Director runs it; I prepare the
looks, script and notes. An approval is a recorded sign-off in the app
that shows who, when and which version. A chat line is a note.

Files read: skills/colour-grading/playbooks/client-review-session.md.

### Q13: How does the pack treat the Instagram HDR row?

Verified for phone uploads (Meta's engineering posts); unverified for
an edited master, as no Instagram help page with HDR upload specs for
one was found. So I deliver SDR for an edited master until a person
has tested privately.

Files read: skills/colour-grading/frameworks/hdr-and-wide-gamut.md,
sources.md.
