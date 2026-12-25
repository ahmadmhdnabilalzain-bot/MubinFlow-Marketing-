# Questions (senior bar): colour-grading

Answer from the pack alone. Each shows the expected answer and file.

### Q1
Which Resolve features need the Studio edition, and what does the free
edition cap?

Expected: Studio adds noise reduction, Dolby Vision and HDR10+
grading, IMF and DCP; free finishes to UHD at up to 60 fps. A 10-bit
render is not listed as Studio only (unverified).

File: playbooks/resolve-node-finishing.md

### Q2
In what order do the serial nodes sit, and where is the look?

Expected: balance, contrast, sat, secondaries, then the look last, as
one switchable node.

File: playbooks/resolve-node-finishing.md

### Q3
Which engine does `film_finish` use by default and what does it refuse?

Expected: a Blender engine; Resolve only where the host passes it. It
refuses a grade inside a mask and skin protection in a look.

File: playbooks/secondary-grading.md; tools.md

### Q4
Give the hand-off to Baselight and what proves it.

Expected: CDL per shot, `.cube`, EDL, stills, space named; a ramp
round trip under 1 per cent of range. Baselight is unverified here.

File: frameworks/tool-fluency.md

### Q5
How far apart must subject and background be in the first frame, and
what caption contrast?

Expected: about 15 points of range; at least 4.5 to 1 for the
caption.

File: playbooks/hook-and-cover-frame.md

### Q6
Which hexes do you give a designer, and from which frame?

Expected: white, black and accents sampled from the graded frame; the
brand hex rules for a flat logo; tolerances 8 degrees and 8 per cent.

File: playbooks/brand-across-media.md

### Q7
What goes in the first frame of every set-up when you brief a shooter?

Expected: a grey card or chart for 3 seconds, then a product swatch,
in the light of the shot.

File: playbooks/brief-the-shooter.md

### Q8
What do you keep and what do you skip in a same-day grade?

Expected: keep skin, product, floor, ceiling, tags; skip optional
proofs and list them; finish within 24 hours; cap 20 minutes for 3
shots.

File: playbooks/variants-and-same-day.md

### Q9
What bit depth and codec do you ask for as the grade master?

Expected: 10-bit 4:2:2, such as ProRes 422 HQ; the upload copy comes
from it.

File: frameworks/masters-and-spec.md

### Q10
What contrast ratio for Arabic text and why?

Expected: 7 to 1 for body-size Arabic captions and 4.5 to 1 for large
titles (judgment), because the strokes are thin; the standard asks 4.5
and 3.

File: frameworks/arabic-and-bilingual.md

### Q11
Which standards name the reference display and room, and what could not
be read?

Expected: BT.1886 and BT.2035; titles and status only, the gamma value
and room figures not read.

File: playbooks/calibration-and-viewing.md

### Q12
Who runs the look review, and what counts as an approval?

Expected: no live session is held; the Account Manager agent sends the
pack and the Creative Director agent rules on taste; the client's
recorded sign-off in the app counts, not a chat line.

File: playbooks/client-review-session.md

### Q13
How does the pack treat the Instagram HDR row?

Expected: verified for phone uploads only; unverified for an edited
master, so SDR until a private upload test runs.

File: frameworks/hdr-and-wide-gamut.md
