# Questions: compositing, depth unit D12 (second set)

Technical questions with keys (4gs); a third are selection questions.

### CD19 (core)
A 1080 x 1920 clip loses 10 per cent of width to a stabiliser. What are z and
the total scale s?

Expected answer: z = 1.11 and s = 1.11, fine (limit 1.5). File:
`frameworks/crop-arithmetic-phone-footage.md`.

### CD20 (expert)
A 720 x 1280 clip has shake of d = 20 px. Stabilise?

Expected answer: w = 40/720 = 0.056, z = 1.059, s = 1.59, past 1.5: do not
stabilise; cut it short. File: `frameworks/crop-arithmetic-phone-footage.md`.

### CD21 (selection)
Brief: a 1920 x 1080 landscape clip must become a 9:16 vertical. Crop, paid
enlargement or new take? Why not the others?

Expected answer: Ask for a vertical take: the 608 x 1080 window scales up 1.78,
past the limit. Crop alone is soft and no upscaler is used. File:
`frameworks/crop-arithmetic-phone-footage.md`.

### CD22 (core)
Name the licence fields that must cover a cinema and online use of a fire plate.

Expected answer: Media, territory, term and the edit (alterable), recorded per
element with its id. File: `frameworks/licensed-element-log.md`.

### CD23 (expert)
A row says Term to 2028-12-31 and the post runs to 2029. Verdict?

Expected answer: A fault: the term must be later than the last run day plus the
platform tail; the shot is held. File: `frameworks/licensed-element-log.md`.

### CD24 (selection)
Brief: a spark plate is needed tonight. Free web clip, stock licence or vendor
simulation? Why not the others?

Expected answer: A simulation made in Blender, or a generated plate the plan
holds. No stock clip is bought, and a free web clip is never used. File:
`frameworks/licensed-element-log.md`.

### CD25 (core)
Which working space and file format does the package fix?

Expected answer: ACEScg scene-linear in OpenEXR half float, lossless. File:
`frameworks/vendor-package-form.md`.

### CD26 (expert)
A vendor offers sRGB 8-bit because it is faster. Answer?

Expected answer: Refuse or re-price; no private pipeline is allowed. File:
`frameworks/vendor-package-form.md`.

### CD27 (selection)
Brief: one trusted vendor, six shots, one week. Full package or a loose brief?
Why?

Expected answer: The package still fits, as it is short; a loose brief fits only
if the vendor already returns ACEScg EXR and passes the integrity check. File:
`frameworks/vendor-package-form.md`.

### CD28 (core)
What spill figure fails a matte edge pixel?

Expected answer: Above 0.02 of excess screen colour from comp-check spill. File:
`library/h5/matte-job.md`.

### CD29 (expert)
Which frame decides the matte quality gate?

Expected answer: The worst frame, not the best. File: `library/h5/matte-job.md`.

### CD30 (selection)
Brief: a presenter with fine hair on a mid-grey wall, no screen. Key, roto or
model plus fix? Why not the others?

Expected answer: Model plus fix, licence read today and the worst frame checked;
a key needs a screen and full roto is slow. File: `library/h5/matte-job.md`.

### CD31 (core)
What solve RMS passes at HD and at 4K?

Expected answer: At most 0.5 px up to HD and 1 px at 4K. File:
`library/h5/clean-and-screen-job.md`.

### CD32 (expert)
Why is a mean a poor clean plate on a moving object?

Expected answer: A ghost of the object stays; use temporal fill. File:
`library/h5/clean-and-screen-job.md`.

### CD33 (selection)
Brief: a flat sign must be replaced in a handheld shot. Plane track or 3D solve?
Why?

Expected answer: Plane track; a 3D solve is for a travelling camera with
parallax. File: `library/h5/clean-and-screen-job.md`.

### CD34 (core)
How is blur length found from the shutter?

Expected answer: Speed times shutter angle over 360. File:
`library/h5/integration-match-job.md`.

### CD35 (expert)
Why not redistort with another tool's numbers?

Expected answer: Corners go black or bent; use the same fit both ways. File:
`library/h5/integration-match-job.md`.

### CD36 (selection)
Brief: a lit lantern element placed at 5 m in a phone plate. Disc or gaussian
blur? Why?

Expected answer: Disc blur on lit highlights; a gaussian only on plain areas.
File: `library/h5/integration-match-job.md`.

### CD37 (core)
Above what camera move do cards slide?

Expected answer: Above about 10 degrees. File: `library/h5/set-and-elements-
job.md`.

### CD38 (expert)
What season and haze error is named for skies?

Expected answer: A saturated deep-blue horizon on a dusty day; match season and
hour. File: `library/h5/set-and-elements-job.md`.

### CD39 (selection)
Brief: a camera moves through an extended set. Card, projection or 3D? Why not
the others?

Expected answer: 3D; cards and projection break with parallax from a through-
move. File: `library/h5/set-and-elements-job.md`.

### CD40 (core)
What does a beauty-only render get back?

Expected answer: It returns to its maker with the channel list of the AOV file.
File: `library/m9/playbook-finish-pass.md`.

### CD41 (expert)
When is banding checked?

Expected answer: After the encode, not before. File: `library/m9/playbook-
finish-pass.md`.

### CD42 (selection)
Brief: a noisy old plate with banding in a wall. Grade it away or repair on the
plate? Why?

Expected answer: Repair on the plate (half-float work and noise before the 8-bit
write); a grade does not stop banding returning after the encode. File:
`library/m9/playbook-finish-pass.md`.

### CD43 (core)
What factor usually survives enlargement?

Expected answer: 720p into 1080p (1.5 times) by plain resize; never past
1080p. File:
`playbooks/brief-enlarge-and-repair.md`.

### CD44 (expert)
Which accept scores apply to an enlarged face area?

Expected answer: Round trip above 0.95; face and label above 0.9 against a plain
resize. File: `playbooks/brief-enlarge-and-repair.md`.

### CD45 (selection)
Brief: a warped hand in a generated shot. Filter, service or new shot? Why?

Expected answer: Cut, mask a good frame or a new shot; a filter cannot fix a
warped limb. File: `playbooks/brief-enlarge-and-repair.md`.

### CD46 (core)
Can the agent attend the review?

Expected answer: No; we hold no meeting or live review. Notes come written
in the app, and the agent turns them into changes. File:
`playbooks/client-in-the-room.md`.

### CD47 (expert)
Client: "make the colour pop". Answer?

Expected answer: Brand colour holds within delta E 2000 of 3; the scene's light
can change, not the product's colour. File: `playbooks/client-in-the-room.md`.

### CD48 (selection)
Brief: the client asks to remove a regulator badge from a plate. Do it? Why?

Expected answer: No; a mark that tells the truth stays, and compliance owns it.
File: `playbooks/client-in-the-room.md`.
