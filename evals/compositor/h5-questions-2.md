# Questions: compositor, unit H5 (part 2)

Technical questions on the H5 files: matte, camera match, depth, set,
elements and tools. Depth is in each heading; selection questions give a
brief and ask which approach and why not the others.

### Q26 (selection)
A 3D product render needs a new light, and a flat photo of a bottle needs a
warmer rim. Which depth route for each?

Expected answer: The render: use its own normal and depth passes. The photo: a
light wrap and a coloured rim; a depth-model relight on the bottle's glass would
fail. File: `library/h5/relight-with-depth.md`

### Q27 (expert)
A light wrap with sigma 20 px makes the subject look ghostly. What measured
width and what is the cure?

Expected answer: It reached 47 px into the subject; sigma 8 gave 19 px and sigma
3 gave 7. Use sigma about 8 and strength 0.2 to 0.4, masked by an eroded matte.
File: `library/h5/relight-with-depth.md`

### Q28 (basic)
When must the plate not be keyed to make a smoke matte?

Expected answer: Never key smoke from the plate: it leaves the plate's tone in
the smoke. Use a luma or colour-difference matte of the element as alpha. File:
`library/h5/matte-craft-2.md`

### Q29 (expert)
A solve shows an RMS of 0.2 px, yet the cube slides. What explains it and what
is checked?

Expected answer: RMS follows tracker noise, not correctness; tracks on
reflections or a wrong lens can fit well. Check the cube on every frame, the
lens, and scale from a measured distance [S7209]. File: `library/h5/camera-
solve-and-screens.md`

### Q30 (selection)
A tripod pan with no parallax and a handheld walk past a set. Which solve for
each?

Expected answer: The pan: a tripod solve (5 to 10 tracks) or 2D track [S7209];
the walk: a full 3D solve with 12 to 30 tracks. File: `library/h5/camera-solve-
and-screens.md`

### Q31 (basic)
State the pass limits for a solve RMS and what the run showed for 0.3 px track
noise.

Expected answer: At most 0.5 px up to HD and 1 px at 4K; 0.3 px noise gave 0.42
px RMS and a focal length within 0.5%. File: `library/h5/camera-solve-and-
screens.md`

### Q32 (expert)
A phone screen is replaced with a recorded capture and rolling bars appear on
only one of them. Why and how fixed?

Expected answer: A 60 Hz screen at 25 fps shows bars; the capture lacks them.
Record the new content with the same bars or none and say which; smooth the
track and lift the black. File: `library/h5/camera-solve-and-screens.md`

### Q33 (expert)
Why does a median give a cleaner clean plate than a mean, and what did the run
show?

Expected answer: The mean keeps a ghost of the moving object. Median error
0.0085 against 0.0323 for the mean; the object must cover a pixel in under half
the frames. File: `library/h5/clean-plates-and-beauty.md`

### Q34 (selection)
A 60 by 80 px hole in a brick wall, one frame, and a wire across plain sky.
Which fill for each?

Expected answer: The wall: a patch from the same wall; classical inpaint came
back as mush (detail 4.9 against 84.9). The sky wire: classical inpaint with a
small mask [S7217]. File: `library/h5/clean-plates-and-beauty.md`

### Q35 (expert)
Why is a generated fill never left unlabelled or ungrained, and what else is
checked?

Expected answer: It is cleaner than the plate and may invent text or faces; re-
grain it, check each invented element, label and log it; ProPainter non-
commercial and the Stable Diffusion RAIL licence have limits [S7204] [S7207].
File: `library/h5/clean-plates-and-beauty.md`

### Q36 (expert)
What may beauty work not do and what is the test of plastic skin?

Expected answer: It may not slim, lighten or reshape a person; spots, stray
hairs, shine only. A face at 100% must show pores. File: `library/h5/clean-
plates-and-beauty.md`

### Q37 (basic)
What does a Tripod solve in Blender assume and warn?

Expected answer: The camera only rotates; features are reprojected onto a
sphere; more tracks do not help; 5 to 10 on frame is usual [S7209]. File:
`library/h5/camera-solve-and-screens.md`

### Q38 (selection)
A dhow plate at a dusty hour with a flat white sky; client says deep blue. Route
and why not the stock blue?

Expected answer: Pale blue sky with a warm low horizon, matched in Lab to the
plate; not a deep-blue stock sky which matches no light and tells the viewer it
is false [S7226, judgment]. File: `library/h5/set-extension.md`

### Q39 (expert)
Where does a card-based set extension fail and what is the next step?

Expected answer: When the camera moves more than about 10 degrees across the
shot, cards slide; build rough 3D and project onto it [S7225]. File:
`library/h5/set-extension.md`

### Q40 (selection)
A brief for an off-plan tower asks for the finished building in a real plate.
What is the answer?

Expected answer: Show only what the plan allows and label it an artist's
impression; not a plate with a finished tower unlabelled. File: `library/h5/set-
extension.md`

### Q41 (basic)
What sources of sky and HDRI are free for commercial use and what must be done?

Expected answer: Poly Haven assets are CC0 [S7220]; log each in the licensed
element log. File: `library/h5/set-extension.md`

### Q42 (expert)
A crowd of 60 figures must fit a 1920 by 300 px band. What limits the density?

Expected answer: Minimum gap: 60 px gave 60 placed figures; 90 px did not fill
the band. Scale size by depth and never repeat a person in one view. File:
`library/h5/element-library.md`

### Q43 (basic)
Why are particle layers made in three depths?

Expected answer: Near are large, soft and fast, far are small and slow; one size
and speed looks flat; defocus by distance. File: `library/h5/element-library.md`

### Q44 (selection)
A beam of sun through a window, locked camera, and a camera that moves through
steam. Which volumetric route each?

Expected answer: Locked: a radial shaft masked by depth. Moving through: a 3D
volume pass; a flat overlay shows no parallax. File: `library/h5/element-
library.md`

### Q45 (expert)
Name three of the FFmpeg despill options and the default of green scale.

Expected answer: type (green or blue), mix (default 0.5), expand, red, green,
blue, brightness, alpha; green defaults to -1 [S7208]. File: `library/h5/tools-
open-code.md`

### Q46 (selection)
A hero 4K matte job with long hair and a deep-render passes pack, and a 10 s
social clip with a screen. Which tool route?

Expected answer: Hero: no 4K is made (5ay), so 1080p at most; no Nuke
artist or seat is ours; say so (a paid tool needs the owner). The social clip:
Fusion free or Natron. File: `library/h5/tools-nuke.md`

### Q47 (basic)
Why is Cryptomatte asked of a 3D artist on a product render?

Expected answer: It gives ID mattes with motion blur, transparency and depth of
field kept, so no hand roto is needed [S7210]. File: `library/h5/tools-nuke.md`

### Q48 (basic)
What does the free Fusion lack compared with Studio, per the pages read?

Expected answer: Stereoscopic 3D, network rendering and third-party plug-ins in
the free version [S7228]; Magic Mask and film grain are Studio extras [S7227].
File: `library/h5/tools-fusion.md`

### Q49 (basic)
What licence does Natron carry and what was not run?

Expected answer: GPLv2 [S7215]; nothing was run as it was not installed and a
binary download is outside the unit. File: `library/h5/tools-natron.md`
