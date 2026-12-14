# Questions: compositor, depth unit D12 (second set)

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
past the limit. Crop alone is soft and an enlargement needs an asset in the
plan. File: `frameworks/crop-arithmetic-phone-footage.md`.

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

Expected answer: Stock or vendor, with the licence read for media and term. A
free web clip has no provable right and is never used. File:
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

Expected answer: Up to 1.5 times; 2 times invents; over 2 is another shot. File:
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

Expected answer: No; the Creative Director or account manager runs the room with
the agent's brief, sheet and script. File: `playbooks/client-in-the-room.md`.

### CD47 (expert)
Client: "make the colour pop". Answer?

Expected answer: Brand colour holds within delta E 2000 of 3; the scene's light
can change, not the product's colour. File: `playbooks/client-in-the-room.md`.

### CD48 (selection)
Brief: the client asks to remove a regulator badge from a plate. Do it? Why?

Expected answer: No; a mark that tells the truth stays, and compliance owns it.
File: `playbooks/client-in-the-room.md`.

### CD49 (core)
What choke and feather start at 1080 wide?

Expected answer: Choke 0.5 to 1 px and feather 0.5 to 1.5 px. File:
`playbooks/cut-out-a-subject.md`.

### CD50 (expert)
Why three flat backgrounds?

Expected answer: Black, mid grey and white show halos that one background hides.
File: `playbooks/cut-out-a-subject.md`.

### CD51 (selection)
Brief: a glass bottle must go on a new background. Matte or shoot? Why?

Expected answer: Shoot or generate it on the final background; a matte cannot
remove the old room's reflection. File: `playbooks/cut-out-a-subject.md`.

### CD52 (core)
What is the lowest rung of the removal ladder?

Expected answer: Reframe or crop it out. File: `playbooks/clean-up-and-
remove.md`.

### CD53 (expert)
What frame-to-frame difference marks a boiling patch?

Expected answer: More than 1 percentage point from its neighbour. File:
`playbooks/clean-up-and-remove.md`.

### CD54 (selection)
Brief: a cable on a locked villa wall. Patch, fill or video inpainting? Why?

Expected answer: Patch from other frames (rung 3) by the track; fill is for
small still objects and inpainting needs an asset. File: `playbooks/clean-up-
and-remove.md`.

### CD55 (core)
What slip is allowed on a 1080-wide frame?

Expected answer: Within 2 px at the first, middle, last and worst frames. File:
`playbooks/track-and-attach.md`.

### CD56 (expert)
Two features on a generated surface part by 3 px. Meaning?

Expected answer: The surface morphs; no track holds an insert; change the shot.
File: `playbooks/track-and-attach.md`.

### CD57 (selection)
Brief: a poster on a wall in a pan. One point or planar track? Why?

Expected answer: Planar; a flat surface in perspective needs the whole surface
followed. File: `playbooks/track-and-attach.md`.

### CD58 (core)
What does the bench do when asked to enlarge?

Expected answer: A plain resize and says so; it adds no detail. File:
`playbooks/enlarge-and-add-frames.md`.

### CD59 (expert)
What source rate does a ramp to 25 per cent from 30 fps need?

Expected answer: 120 fps. File: `playbooks/enlarge-and-add-frames.md`.

### CD60 (selection)
Brief: a generated shot at 720 x 1280 for 1080 x 1920. Enlarge or re-render?
Why?

Expected answer: Ask for a re-render at size first; the service is for when a
second run is not worth its estimate. File: `playbooks/enlarge-and-add-
frames.md`.

### CD61 (core)
How much frame-to-frame luminance variation is steady?

Expected answer: Under 2 per cent outside real light changes. File:
`playbooks/repair-generated-faults.md`.

### CD62 (expert)
Fault covers over a quarter of the shot. Action?

Expected answer: Change the shot. File: `playbooks/repair-generated-faults.md`.

### CD63 (selection)
Brief: boiling skin on a hero face. Smooth, denoise or person? Why?

Expected answer: A person only; faces of real people and hero faces are a
person's task and smoothing removes pores. File: `playbooks/repair-generated-
faults.md`.

### CD64 (core)
What must each shot block with work now also carry?

Expected answer: Alternatives rejected: route chosen, two rejected with facts
and whether tried, and reopen condition. File: `playbooks/write-the-composite-
pass.md`.

### CD65 (expert)
When may the block say "Not applicable"?

Expected answer: When the client's file forces one route; the pass says so.
File: `playbooks/write-the-composite-pass.md`.

### CD66 (selection)
Brief: a declined request. Full pass or hand-off note? Why?

Expected answer: A short pass with the three lines (asked, rule, offer); a note
alone is not enough if files change. File: `playbooks/write-the-composite-
pass.md`.

### CD67 (core)
Which colour space is default for web and social stills?

Expected answer: sRGB unless the brief names print. File: `playbooks/stills-
pass.md`.

### CD68 (expert)
What is wrong with flattening early?

Expected answer: No later fix; keep the layered master. File: `playbooks/stills-
pass.md`.

### CD69 (selection)
Brief: a still must match the film's grade exactly. Pull a frame or make a new
still? Why?

Expected answer: Pull a frame; a new still needs its own light and risks a
mismatch. File: `playbooks/stills-pass.md`.

### CD70 (core)
What contrast ratio must text meet over the busiest frame?

Expected answer: At least 4.5 to 1, measured in linear luminance. File:
`playbooks/graphics-over-film.md`.

### CD71 (expert)
A graphic overlaps a face. Action?

Expected answer: Move it; a face always wins. File: `playbooks/graphics-over-
film.md`.

### CD72 (selection)
Brief: a logo on a wall in a moving shot. Screen or scene space? Why?

Expected answer: Scene space: track, then match perspective, light and
reflection. File: `playbooks/graphics-over-film.md`.

### CD73 (core)
What turn angle makes a clean loop?

Expected answer: Exactly 360 degrees; 359 or 361 jumps. File:
`playbooks/turntable-and-3d-jobs.md`.

### CD74 (expert)
How is an Arabic title made for a 3D job?

Expected answer: Shaped outside Blender as a transparent layer; never typed into
3D text. File: `playbooks/turntable-and-3d-jobs.md`.

### CD75 (selection)
Brief: no model and no side pictures for a tin. 3D or still? Why?

Expected answer: Refuse the 3D job and take the still; a stand-in is not shown
as the real product. File: `playbooks/turntable-and-3d-jobs.md`.

### CD76 (core)
How many hours spare does the clock keep?

Expected answer: 4 hours. File: `playbooks/deadline-clock.md`.

### CD77 (expert)
Why not promise every fix inside the hours?

Expected answer: No reserve; the third return then fails the air time. File:
`playbooks/deadline-clock.md`.

### CD78 (selection)
Brief: 36 hours, repairs for 43 per cent of a shot. Filter all or two cuts? Why?

Expected answer: Two cuts: ship the safe one on time; a filter on 43 per cent of
a shot is not a fix. File: `playbooks/deadline-clock.md`.
