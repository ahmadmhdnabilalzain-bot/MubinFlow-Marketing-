# Questions, continued

Questions for additions 1 to 7. The count in `questions.md` is the one
`org/packs.json` asks for.

### Q35
Which content may sit behind the platform's interface area, and which may
not? What is the empty-band test?

Expected answer: Picture content may (ground, floor, shadow, texture,
the lower body of a hero); reading content may not (text, logo, price, call
to action, the hero's identifying feature, a label). Bottom ground should have
relative luminance 0.18 or less for white interface text at 4.5 to 1, else a
scrim. Empty-band test: ten bands of 192 px; a band with under 3 per cent
content is empty; no two adjacent empty bands unless planned negative space.
File: `vertical-composition.md`

### Q36
Give the hero scale and anchor rules for a vertical frame.

Expected answer: One focal point with its centre at 38 to 45 per cent of the
height; a single hero fills at least 15 per cent of the frame area or 50 per
cent of its width (a 250 x 340 px bean is 4 per cent); ink-weighted centre
between 40 and 55 per cent of the height; a floor to the bottom edge with its
horizon at 60 to 68 per cent.
File: `vertical-composition.md`

### Q37
How do you make flat artwork richer without footage, and when do you stop?

Expected answer: Code draws lettering only, so the pictures are supplied or
generated. On them: at least four depth layers, one light direction, three tones
per object, contact and cast shadows, specular and rim, occlusion, grain 2 to 4
per cent seeded by frame, atmosphere, parallax (scale = 1 + push x depth),
colour depth from the palette. Tone bins from 4 to 6 up to 9 or more. Stop at
three effect types per frame (fewer at lower restraint levels), when it no
longer shows at quarter size, when it harms text contrast, or when the brand
is flat. Gradients as vector fills, not CSS background images.
File: `depth-and-richness.md`

### Q38
What are the size bands for type as a share of frame height?

Expected answer: Hook 7 to 10 per cent (134 to 192 px on 1920), hero line 4.5
to 6.5, supporting 2.8 to 3.6, small or legal not under 44 px; adjacent levels
at least 1.5 times; three levels at most. Reach the hook band by breaking lines
to 10 characters or fewer, because width caps size (about 0.52 x size per
Latin character).
File: `type-led-pieces.md`

### Q39
Where is the one-file-or-two rule for a bilingual piece decided, and what does
the motion system add?

Expected answer: In video-editing `arabic-titles.md`; this pack restates none
of it. It adds one grid, the leader entering first with the second 6 frames
later, the Arabic size ratio taken from the guidelines (measured by the overlay,
never a copied percentage), the leader's direction for all motion, and cutting
words or splitting files rather than shortening a hold.
File: `type-led-pieces.md`

### Q40
How can a hold pass a frozen-frame check, and where may ambient motion go?

Expected answer: Every frame differs from the next by 0.0005 to 0.01 of full
scale (target 0.001 to 0.004). Values: push-in 1.00 to 1.04 over 60 to 90
frames, drift 0.3 to 0.5 px a frame, breathing 0.6 per cent, a turn of 0.2 to
0.5 degrees a frame, a 3 to 6 per cent light change. On ground, hero
and decoration; never on text being read.
File: `holds-and-ambient-motion.md`

### Q41
When must the product be seen, and what makes a first frame work?

Expected answer: Inside the first 2 seconds (60 frames), at least 25 per cent
of the width or 12 per cent of the area, unless a stated teaser. Frame 0 has a
recognisable subject, the hook words in place, the real mark, passes the muted
cover test, keeps subject and hook in the centre 1:1 crop (y 420 to 1500) and
reads at 270 x 480.
File: `product-and-hook-frame.md`

### Q42
How is a product drawn honestly in code?

Expected answer: It is not: code draws lettering only. Use the client's own
photograph cut out, footage, or a shot generated from their pictures, with
only real features; check it (overlap at least 0.92, colour within 6 per
cent) and have the client confirm. A mark without a file is a labelled
stand-in; ask for the file.
File: `product-and-hook-frame.md`

### Q43
Compute what an end card needs when its lines are fixed, and say what to do
if it does not fit.

Expected answer: needed = settle (0.8 s) + longer of R_en (0.3 + 0.25 x words)
and R_ar (0.3 + 0.3 x words) + 0.5 s if bilingual. 15 English words and 14
Arabic: 5.8 s, 174 frames against 90. Options in order: fewer words from the
copy owner, a longer card up to 35 per cent of the piece, a second file, a line
moved off the video only if compliance allows. Never below 44 px; never
speed up.
File: `end-cards.md`

### Q44
Who chooses the route for a subject, what is judged, and what is the failure?

Expected answer: The route is the agent's choice for the job: code (the studio,
Canvas, SVG, Three.js, WebGL and GLSL, HyperFrames, Blender), filmed or
photographed material, or generation; none is a sketch by nature, and a piece
made wholly by code (type, data charts, flat geometric repeats) can be
finished work; code never draws pictures, objects, liquid or smoke. What
is judged is the result beside
its references: would the five leading companies of the client's field put it
on their own page. The failure is cheap craft on any route: weightless
movement, no light, shadow or material, no depth of field or motion blur, stiff
pacing, rough edges, poor colour. Measures are the floor; with no viewer
there is no score for craft, and the judges are blind model viewers
that did not make the piece. The client's own product is shown as it is.
File: `SKILL.md`, `code-or-generation.md`
