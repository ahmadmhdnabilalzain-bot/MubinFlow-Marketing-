# Blind answers: scenarios PM9 to PM12 (unit BA2)

Continues `answers-method-2.md`. Same method: written as the generation
specialist, from the pack only, no rubric, assessment or benchmark file
opened, not scored. Paths are relative to `skills/generation-specialist/`
unless they start with `../`.

## PM9: a fault, not a retry (the label changes shape, first to last frame)

**The fault.** Product drift: the real product's label does not hold
(the catalogue's product-drifts fault, with the "label warps" form that
shows up in zooms and turns). A wrong label is a false claim, so the take
fails however good the rest is.

**The layers to change, and the change.** I do not touch one layer by
luck; I change the ones that own the fault, in this order:
1. Layer 3, holds and references. Write the label as parts the eye can
   check (shape of the label, its edges, its position on the tin) as a
   "holds" field; give the product as several separate views, each named
   as a view of the same one object, with the line "there is only one
   tin"; one role per reference.
2. Layer 4, grammar. Repeat the same words for the label in every beat
   that shows it; end on a stated end state ("label facing the camera").
3. The shot, if it still has a turn or a close zoom: remove the turn,
   keep the move short and slow, and end it before the label fills the
   frame; image to video from the client's photograph with the label
   area out of motion is the safer route.
4. The route, if the label must read in the last frame: composite the
   real packshot in the edit. This is always the answer for a label that
   must be legible. A model draws a label as texture, so it is a
   drawing, not the label.

**Why rewording the same prompt is not the answer.** The cause is not the
choice of words: the same words on the same model with the same
references give the same kind of drift. The method says never "reword and
retry": name the fault, then the layer, change one thing, never the same
prompt twice. Two attempts at most; a third needs the operator, so if
this was already the second attempt the next step is the composite, not
another try. The new accept rows: the label equals the client's
photograph at the first and last frame; the shape of the pack is
unchanged; no words appear that the photograph does not hold.

Files: `frameworks/prompt-method-2.md` (layer 6), `frameworks/fault-
catalogue.md`,
`playbooks/composite-or-generate.md`, `frameworks/reference-roles.md`,
`playbooks/product-and-place-fidelity.md`, `frameworks/accept-rows.md`,
`frameworks/higgsfield-recipe-seedance.md`.

## PM10: two models, one spec (a 6 s perfume hand-off)

**The model-free spec (layers 1 to 4, written once).**
```
intent:   a viewer feels the gift of a fragrance is a quiet, careful act
subject:  the real bottle = reference photographs | holds: shape, cap,
          colour; two hands seen to the wrist in plain cream sleeves
          | holds: sleeve colour, hand shape
action:   one hand offers the bottle and the other takes it, because
          the second hand opened its palm
camera:   medium close at counter height -> slow push-in -> held
lens:     50 mm, height 0.9 m, shallow depth, one moving thing only
light:    window, left, warm; one source; shadows fall right
setting:  stone counter; a plain wall behind
sound:    glass on a palm, fabric rustle | silent: music, speech
end:      the bottle held in the receiving hand; the other hand gone;
          held half a second
limits:   no words, no label read in the moving shot (the real label is
          composited in the last frame), no faces
refs:     the bottle photographs, each with its role
```
The risk screen scores a hand-off at two (fine hands, real product), so
I keep the hands in a medium close, small and slow, and the label
composited.

**The dialect differences only.**
- Seedance 2.5: `mode` `omni_reference`; the bottle views as
  `image_references`, each with its role in a reference map ("these are
  views of one bottle"); optional time blocks (0 to 2, 2 to 4, 4 to 6
  s); `duration` 6 (it takes 4 to 30 s); ratio in `aspect_ratio` (many
  ratios); 1080p; `bitrate_mode` high; `generate_audio` on.
- Veo 3.1: `duration` 6 (it takes only 4, 6 or 8 s); ratio 16:9 or 9:16
  only; ONE start image only, so the several views collapse to one
  photograph and its role goes in the words; `quality` basic, high or
  ultra (the best for delivery); the one viewed prompt opened "No
  subtitles. No captions. No music." and named the sound; no
  reference-role map, no audio references. Its own prompt guide is not
  read [unverified], so seed, shot-window and prompt-enhancing fields
  are confirmed on the model page first. Veo suits a short shot whose
  sound matters; here Seedance is the first choice for the references.

**What must be identical in both.** The whole spec: the subject and
what holds, the action and its cause, the camera start, move and end,
the lens and height, the light, the end state, what is heard, the
limits, the real-label composite and the same words for the same
parts. A difference in any of them means two pieces, not one test. Only
the field names, the length setting, the reference syntax, the audio
field, the quality setting and the ratio field differ.

Files: `frameworks/prompt-method.md`, `prompt-method-2.md`,
`frameworks/higgsfield-recipe-seedance.md`,
`frameworks/higgsfield-recipe-other-video.md`, `frameworks/model-facts.md`,
`playbooks/design-a-shot.md`, `playbooks/composite-or-generate.md`.

## PM11: take apart a sample (P01 from `samples-pictures.md`)

I did not open the sample file: this answer is given as the agent would
give it, from the pack only. The pack holds a worked reverse of P01
(`frameworks/prompt-reverse.md`, example 2), so the rows below come from
that record, marked "per the pack's record", and anything not in it is
"unknown".

**The reverse table (per the pack's record).**
- Shot: one wide, slightly low still of an ancient hilltop.
- Subject: a tall stone pillar shaped like a letter, about five metres
  high, with a faint carving of an arm and a fox; a tiny figure at its
  foot. Holds: pillar shape, the carving, the figure's scale.
- Frame and lens: very wide, slightly low, an anamorphic feel; weight
  off centre (pillar right, figure left). Exact lens: unknown.
- Light and colour: cold dawn skylight, low mist, a thin warm line on
  the horizon; teal and slate.
- Text: none. Settings, model and seed: unknown.
- Join: not applicable to a still. Intent (inferred): awe at the scale
  of a human act long ago.
- Faults: the carving looks laid on the stone; the mist at one edge
  looks pasted.

**The idea kept:** a human-sized marker beside a monument; one cold
palette with a single warm line; the size given in measured units.
**The surface replaced:** the era, the stone, the carvings, the hilltop
and the dawn.

**Rebuild for a developer's tower at blue hour, with client photographs.**
Layer 1: a viewer sees the scale and calm of the tower at dusk and asks
for details. Layer 2: one frozen moment, the last light just leaving
the sky as the windows warm.
```
subject:  the tower = images 1 to 3 (client photographs) | holds: form,
          floors, crown, façade pattern; a small figure from behind
          at the base for scale (an AI figure, at most one)
frame:    low, slightly wide, 24 mm, 1.6 m, weight off centre (tower
          right, figure left); ratio per destination, in the field
light:    cold blue sky, a thin warm band at the horizon, a few lit
          windows (an unfixed few, not a count); shadows fall away
          from the sky glow; ground colour bounces up
setting:  plaza edge, a bus shelter and a taxi as scale markers; the
          tower height: unknown (ask the developer, do not invent)
end:      the tower tall in frame, calm, the warm band behind it
limits:   no text, no logo, no signature; no façade detail the
          photographs do not show; the tower is never named to the
          model
```
**The fault I carry and how I avoid it.** The reference's carving looks
laid on and its mist looks pasted. For us that is invented façade
detail and a pasted haze layer at the edges. I avoid the first by taking
every façade detail from the photographs as references with a role (the
form and the pattern), never from the words; I avoid the second by
asking for no haze layer, keeping the sky and ground separate in the
words, and checking the edges and corners at full zoom. A building not
yet built is shown only from the developer's own render and is labelled
so; the sales claims and any price go to `compliance`.

**Model and fields.** GPT Image 2.6 Sunburst, quality at the top setting,
`resolution` 2k (no 4K unless written), ratio in the field, the
photographs as references up to the model's cap, each tagged with its
role.

Files: `frameworks/prompt-reverse.md`, `frameworks/prompt-method.md`,
`frameworks/reference-roles.md`, `frameworks/higgsfield-recipe-pictures.md`,
`frameworks/recipes-cars-fashion-property.md`,
`playbooks/product-and-place-fidelity.md`.

## PM12: a long film (Rimal Roastery, 40 s, nine shots)

**Intent.** A viewer feels the last batch of the day is made with care,
and plans a visit. One intent; every shot is judged against it.

**Nine beats, as cause then effect, with one join rule.**
The join rule: every shot ends on a round copper form (drum, dial, lid,
cup rim, lamp) and the next opens on one, so the cut is the only thing
the viewer sees twice. Pace: about 4.4 s a shot, calm.
1. She pulls the shutter chain; the shutter lifts and warm light spills.
2. The light reaches the lamps; they glow on in turn.
3. She tips the sack; beans fall into the hopper.
4. Heat builds; the beans darken and the dial rises (shot 4).
5. The first crack sounds; she turns her head to listen.
6. She stands still; the room holds its breath (a hold on purpose).
7. She pulls the lever; the drum empties and chaff lifts in the light.
8. The cooling beans fill the tray; steam passes the window.
9. The door opens on the street; the shopfront glows; a held frame.

**The shared design block (written once, repeated word for word).**
Parts are read from the client's photographs, not invented:
```
subject:  roaster-woman, an AI character with a sheet and id: grey
          braid, indigo apron with strap | holds: all of these
          copper drum shoulder-high with a dented hopper, brass dial,
          glass sight tube | holds: all of these, every shot
light:    window, left, warm; copper is the only saturated colour
setting:  cream and grey room; burlap sack at right (scale marker)
camera:   handheld, small drift; each jolt has a cause, each recovery
          finds her hands or the dial
```
**Spec for shot 4 (14 to 18 s).**
```
subject:  the copper drum and its sight tube, close | holds: dented
          hopper, brass dial, glass tube, as in the design block
action:   beans darken and the dial rises, because heat is building
camera:   close, 85 mm, height at the tube; push-in from the tube to
          the dial; the lens does not zoom
light:    window, left, warm; the glass catches one soft highlight
setting:  drum body fills the frame; a sliver of burlap at the edge
sound:    beans shifting, a faint rising crackle, the dial's tick |
          silent: music, speech
end:      the dial on the mark, a round form centred (the join to
          shot 5), held a half beat
limits:   no words on the dial or tube; no hands in this shot
refs:     the drum photographs, role: shape and parts only
```
**Model and route.** Happy Wan (2 to 45 s, up to 50 references), ratio in
the field, 1080p, audio on. Fall-back: Seedance 2.5 shots of 20 to 30 s
chained from accepted anchors, cut in the edit.

**The order of checks before any spend.**
1. Lint the words: one action and one move a shot, a light, an end state,
   sound named, no count of small things, every part repeated where it
   shows.
2. Lint against the intent: does each beat serve the one intent, and does
   the join rule hold at every cut?
3. Places and products: the room and the drum come from references (a
   real place and a real product); the sign and the logo are composited.
4. Consent and labelling: the roaster-woman is an AI character with a
   sheet; `compliance` cleared the label.
5. The pre-submit list: references with roles, every costly field set
   (ratio, length, resolution, audio), the estimate from the host for the
   exact request and within the plan's total, three accept rows a shot.
6. A one-shot proof (shot 4) at delivery size, then the first and last
   frame against the design block; only then the 40 s pass.
7. A signed plan; a third attempt needs the operator.

Files: `frameworks/prompt-method.md`, `prompt-method-2.md`,
`frameworks/higgsfield-recipe-happy-wan.md`,
`frameworks/sample-patterns.md`, `playbooks/make-a-full-film.md`,
`playbooks/ai-characters-across-shots.md`, `checklists/before-submit.md`
(named in `SKILL.md`; not opened), `frameworks/accept-rows.md`.

