# Blind answers: scenarios PM1 to PM6 (unit BA2)

Written as the generation specialist would hand them over, from the pack
only. No rubric, assessment or benchmark file was opened. Not scored.
Each answer gives: the intent; the beats as cause and effect; the spec in
fields; the grammar; the dialect; the check. Paths are relative to
`skills/generation-specialist/` unless they start with `../`.

## PM1: dental clinic reassurance film (Noor Dental Clinic, 15 s, 9:16)

**Intent.** A parent sees the clinic is calm and child-sized, so books a
first visit. (Proof the viewer sees: an unhurried, quiet, soft-lit room.
"Calm" is never written to the model; a quiet room is.)

**Constraints set now (layer 1):** no faces of any patient or child, no
treatment, no tools in a mouth, no teeth, no claim ("painless", "best").
The clinic is a regulated sector: the cleared words and any claim belong
to `compliance` through the Creative Director. No words from the model.
If the film implies Noor's own waiting room, the room comes from the
clinic's photographs (layout, materials, light, no people); with none,
it is marked "invented place" and does not pretend to be the clinic.

**Beats (cause then effect, 5 s each):**
1. The door chimes (a visitor off frame); warm window light falls across
   an empty low bench with picture books.
2. The air from the door sets a hanging mobile of soft felt stars turning
   slowly (the middle shot).
3. The mobile settles; the camera rests on a folded mint towel at the
   reception edge; a held last frame with clean space for the logo.

**Spec for the middle shot (5 to 10 s):**
```
subject:  hanging mobile of soft felt stars in mint and cream (an
          unfixed few) | holds: colours, felt texture, one cord
action:   turns slowly because air moved from the door
camera:   medium -> slow push-in -> tight; the camera travels, no zoom
lens:     50 mm, height 0.9 m (a child's eye level), shallow depth
light:    window, left, soft morning; one source, same words every shot
setting:  clinic waiting room; low bench at right as the scale marker
sound:    soft chime fading, felt rustle, room tone | silent: speech,
          music, any instrument
end:      stars at rest, one star centred
limits:   no faces, no tools, no treatment, no words, no logo drawn
refs:     image 1: the real room (layout, materials, light only)
```

**Wording rules applied:** parts not adjectives (felt, mint, cord); one
move; cause chain in order; measured quantities (50 mm, 0.9 m, 5 s); the
end state stated; sound inside its beat; no genre or quality word; the
ratio in the field, not in words; exclusions short and last.

**Dialect (Seedance 2.5):** `mode` `omni_reference` with the room photo
as `image_references` and its role written in a reference map ("Image 1
is the layout, materials and light of the room; use no people"); time
blocks 0 to 5 s, 5 to 10 s, 10 to 15 s; `duration` 15; `aspect_ratio`
9:16 in the field; `resolution` 1080p; `bitrate_mode` high;
`generate_audio` on for effects (the prompt says no speech, no music;
music is laid in the edit if wanted). Without a room photo, `t2v`.

**Check.** Lint: one action and one move per shot, a light, an end state,
sound named, no count of small things. Lint against the intent. Then
before submit: references have roles, settings are fields, estimate from
the host, three accept rows (no faces in any frame; mobile held; clean
area for the logo). After a take: name the fault, then the layer
(a morph near the mobile is layer 3, make the move slower and smaller).

Files: `frameworks/prompt-method.md`, `prompt-method-2.md`,
`frameworks/higgsfield-recipe-seedance.md`,
`frameworks/accept-rows.md`, `playbooks/product-and-place-fidelity.md`.

## PM2: bank app savings goal (Marjan Bank, 10 s motion piece)

**Intent.** A customer sees a savings goal fill up, one step at a time,
and starts one. The viewer's proof: a bar that visibly reaches its mark.

**What the model generates, and what it does not.** The piece is a
motion graphic, so the layout is code (`../motion-design/SKILL.md`):
the screens, every figure, every word and the logo are set in code from
the bank's own files. The Arabic and the English are laid by the
renderer from the `arabic-brand-sheet`; no model draws a numeral or a
letter. The model may give only a plate under the layout: a quiet
background of soft paper or light, no words, no figures, no screen, with
one accent colour. If the layer were removed the piece would still work;
that is where the line lies. A banking claim (rate, "guaranteed") is for
`compliance`.

**Spec fields that change for a motion graphic:**
```
subject:  a layout (frames, a bar, a coin-shaped marker), not a scene
holds:    grid, safe margins, palette, the bar's start colour
action:   each beat is a state of the layout, with an easing
camera:   a move of the frame (a slow scale of 1.0 to 1.04), in frames
lens:     none; light is a palette and a contrast rule (one gold accent
          on a deep ground; contrast ratio at least 4.5:1, 7:1 headline)
setting:  the plate, if any
sound:    a beat grid (a soft tick per step, a chime at the goal), laid
          by the film editor, not generated with the picture
end:      the bar full, the goal line held for a second
limits:   figures and words from code; script direction both
```
**Beats (cause then effect; 30 fps, so 300 frames):**
1. 0 to 2.5 s: the goal card enters (cause: the customer sets a goal).
2. 2.5 to 7 s: three steps, the bar rises at each (cause: a tap each).
3. 7 to 9 s: the bar reaches the mark and the marker lights.
4. 9 to 10 s: a held end frame, the logo laid from file.
The Arabic cut is mirrored: the bar fills from right to left, since a
right-to-left viewer scans from the right.

**Grammar and dialect.** Nouns are layout parts and easings, time is in
frames, type is placed in code. If a plate is generated, a still model
(GPT Image 2.6 at delivery size, ratio in the field) or a paper-look
film model with a palette lock line; either way "no text, no numerals,
no screens" closes the prompt.

**Check.** Every figure read against the source; contrast measured;
safe-zone check per platform; no generated text anywhere (corners
checked); the Arabic read by a person; the animation checked on the
last frame.

Files: `frameworks/prompt-method.md` (the method across media),
`prompt-method-2.md`, `frameworks/gulf-method.md`,
`frameworks/higgsfield-recipe-other-video.md`, `SKILL.md`.

## PM3: perfume with an Arabic voice-over (Oud Atelier, 20 s)

**Intent.** A viewer feels the fragrance is rare and unhurried, and
asks for it in store. (No smell claim; the proof is amber light and a
slow curl of incense smoke.)

**Constraints.** The bottle is real, so its shape, label and Arabic print
come from the three photographs and are composited, never drawn. The
voice-over is a human voice actor's read: consent and licence on file;
the line is checked by the Arabic editor and the gulf-reader's attested
usage; nothing is generated by the picture model. No religious backdrop.

**Beats:** (1) 0 to 7 s: a window blind opens, amber light crosses an
empty dark stone surface (cause: the sun moves); (2) 7 to 15 s: a thin
trail of incense smoke drifts across the light (cause: an unseen
burner) as the real bottle is placed in the composite; (3) 15 to 20 s:
a held frame, the bottle centred, space for the line and logo.

**Spec for the bottle shot (the plate):**
```
subject:  the bottle = composited from images 1 to 3 | holds: shape,
          cap, label, colour; the plate is the empty surface only
action:   light slides across the surface because the blind opens
camera:   locked; no move (the film editor needs no tracking)
lens:     85 mm, height 0.2 m, shallow depth
light:    window, left, amber, low; shadows fall right; stone colour
          bounces warm into them; a soft reflection on the stone
setting:  dark stone; a flat empty spot at the right height
sound:    none generated; voice, bed and effects laid separately
end:      light settled, empty spot centred
limits:   no text, no label, no hand, no bottle drawn by the model
refs:     images 1 to 3: the bottle, for the film editor
```
The light direction and horizon are written into the plan for the
film editor; the grain matches because the plate is made at final size.

**The Arabic line.** The actor reads it to a script as spoken: numbers as
Arabic words, the brand name tested aloud, standard or colloquial
register fixed in the intent. The recorded read is measured to 0.01 s
and the cut is built round it (the Arabic line is not the English
length). Voice enters 0.2 to 0.5 s after the first picture and ends at
least 0.4 s before the last frame.

**The bottle label.** Composited from the client's photograph at full
size; the label is a row for the film editor, not for the model. Arabic
print on the pack is never generated. If a turn of the bottle is wanted,
a 3D build from the three photographs gives the pose, and the real
pixels are laid over it; with three views only, no orbit past 90 to 120
degrees and no invented back.

**Grammar and dialect.** Order: look and holds, action with cause,
camera, light, end, exclusions. Dialect: a still plate from GPT Image
2.6 (2k, ratio in the field), then Seedance 2.5 `omni_reference` with
that plate as `start_image`, `duration` 20, `generate_audio` off (a
voice and a bed are laid, so no stray sound), 1080p, bitrate high.

**Check.** Plate: the smoke stays thin and slow, no pasted layer at the
edges, shadows fit the window; composite: label equals the photograph at
the first and last frame, shadow and reflection fit, edge clean;
sound: transcript equals the approved script.

Files: `playbooks/composite-or-generate.md`,
`playbooks/product-and-place-fidelity.md`, `frameworks/gulf-method.md`,
`frameworks/sound-method.md`,
`frameworks/sound-method-arabic-voice.md`,
`frameworks/sound-method-beats-and-timing.md`,
`frameworks/higgsfield-recipe-seedance.md`.

## PM4: outdoor billboard still (Wahat Motors, 48-sheet, a two-second look)

**What changes in the spec of a still.** The intent is one idea read at
speed: the car, one line of seven words or fewer, the brand. A driver
sees it for about two seconds, from 30 to 180 m, so detail is wasted and
the silhouette, the colour and the single focal contrast do the work.
Frame space is part of the spec: the car takes the full height and one
side; a plain area of the other third is kept clean for the headline,
placed by reading direction (brand top-left in Latin, top-right in
Arabic, if both are used). Distance: the picture is judged from far, so
a lower angle and a longer lens give a clean, simple shape.

**Ratio and size.** The 48-sheet's exact proportions are not in the pack
[not found]; the owner's spec sheet decides. The IAB poster shape listed
is 400 by 840 (about 2.1:1). I set the ratio in the field to the sheet's
and take the file size from the owner, at delivery size (no 4K unless
written). GPT Image 2.6 takes ratios from 1:3 to 3:1.

**Spec:**
```
subject:  the real car = images 1 to 4 (several views) | holds: body
          lines, grille, lamps, colour; one car only
action:   frozen: the car at rest on a clear road, nose angled to the
          clean third
lens:     135 mm feel, height at the bumper, three-quarter front
light:    low sun, left, hard rim light; shadows fall right and long;
          warm ground colour bounces into them
setting:  open road, pale ground; the horizon low
end:      car large, one focal contrast: car colour against a quiet field
limits:   no text, no plate, no badge lettering from the model, no
          signature; a plain area (the right third) for the line
```
The car's shape is a real product: the route is a plate with the real
photograph composited (the ladder), with reference generation as the
fall-back and the shape and badge areas checked.

**Contrast and type size (the designer's, from the table).** Headline
contrast 7:1 or above outdoors (4.5:1 is only the floor); bold sans, no
thin hairlines; avoid large pure white fields in sun. Letter heights
from the published tables: 10 to 20 cm at 30 to 61 m; 51 to 61 cm at 150
to 180 m; the Arabic gets a margin and is tested at distance. The test:
print on A4, show five seconds at 1.8 m, and ask what was remembered.

**Who sets the headline.** The copywriter writes it; the graphic designer
sets it in the renderer from the `arabic-brand-sheet`; no model ever
asks for words. The model leaves the clean area; the designer places the
line and the logo.

**Check.** The car equals the client's photographs in shape, colour and
number; the corners hold no signature or seal; the clean area is plain.

Files: `frameworks/prompt-method.md`, `frameworks/higgsfield-recipe-
pictures.md`,
`playbooks/picture-prompt.md`, `playbooks/composite-or-generate.md`,
`frameworks/recipes-cars-fashion-property.md`,
`../out-of-home/glance-reading.md`, `../out-of-home/type-and-contrast.md`,
`../platform-specs/ads/dooh.md`, `playbooks/choose-the-model.md`.
