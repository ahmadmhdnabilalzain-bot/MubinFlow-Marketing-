# Answers, set method, round 2 (RA3), part 2: PM7 to PM12

Written 2026-12-11 as the generation specialist, from
`skills/generation-specialist/` and `skills/higgsfield/` only. Every
prompt is derived from the brief through the six layers. Money lines
are credits from the Higgsfield pricing page read 2026-12-10 [S35],
at USD 0.049 a credit on the Plus plan (derived), linear in seconds
[judgment]. They are placeholders: quote `/estimate` on the exact
body before any spend. No draft, Flash, Lite, Mini or 480p (4db); no
4K (4dc); no paid call made here.

## PM7: reverse a competitor advert

Steps, from the finished piece alone:
1. Watch with picture on, then off; note what the sound alone tells.
2. Cut into shots, one line each with start and end time; count cuts
   per second (the pace).
3. Fill the spec fields per shot, each marked read, inferred or
   unknown.
4. Find what holds across shots (garment, mark, colour, room).
5. Find the joins (a colour, shape, sound, pose); the joins are
   usually the idea.
6. Name the beats and the intent.
7. List the faults seen; each is a layer to fix in ours.
8. Separate idea (intent, beats, joins) from surface (palette,
   subject, props).
9. Rights, then rebuild from layer 1.
Marked unknown, never guessed: the model, the settings, the seed, the
lens in millimetres, the cost, the prompt, the exact length of each
shot unless timed on the file, the reference images, the sound source.
Kept: the idea in two lines (what changes, why it lands). Replaced:
the surface: the rival's characters, palette, props and shot order.
Table to produce: shot, spec fields (read, inferred, unknown), held,
join, fault. The rival's prompt is never pasted into notes.
Rights check: no logo, character, face, score or named style of the
rival or a living artist; nothing implies the rival made or approves
ours; the client's own product and consent only; an AI person
marked; the brief says "like it", so ask which idea they want kept.
Choose our model by the routing playbook for the new brief, not by
guessing theirs. Nothing is generated at this stage; no estimate.
Accept: (1) the table has no field filled by a guess; (2) the new
intent shares the idea, not a shot; (3) the rights row has an owner.

## PM8: the real coffee tin

Derived, not recited: the recipe example uses the scoop beat. Here the
beat is the tin set down, chosen for a 15 s film, beat 3 of 3.
Intent: a buyer sees the tin is warm and real, and wants the cup.
Beats: 0 to 5 s the roaster door opens and beans fall into a tray;
5 to 10 s the tray tips and beans pour into the tin; 10 to 15 s the
lid closes and the tin is set down, held.

Spec, beat 3:
```
subject:  Rimal tin, copper-coloured, dented lid rim | holds: shape,
          lid, label side-on only; barista's forearm, green apron
action:   presses the lid shut with a palm, then sets the tin down
camera:   close, side-on, counter height 0.95 m, locked
lens:     85 mm, shallow depth of field
light:    window, left, warm, one source, late morning
setting:  walnut counter; a burlap sack 0.6 m tall at right
sound:    lid pop, tin on wood | silent: music, speech
end:      tin at rest, label turned from camera, held 0.5 s
limits:   no words from a model; the label is composited in the edit
refs:     image 1: the tin photograph, role: shape and colour
```
Grammar: clauses in order: format and look, subject and holds, action
with cause, camera start and end, light, sound, end state,
exclusions. The lid is "pressed, then the tin set down", a cause chain.
Label: a label that must read at the end is composited from the client's
photograph (ladder); the model only holds the tin's shape.
Dialect, Seedance 2.5: `mode` omni_reference; `image_references` with
the role in a reference map; block "10 to 15 s"; `duration` 5 for a
proof of the beat (the whole film is 15); `resolution` 1080p;
`bitrate_mode` high; `aspect_ratio` 9:16 in the field; audio on.
Estimate 2026-12-11: 5 s at 1080p, 80 credits, about USD 3.92; the
film, 240 credits, about USD 11.76.
Accept: (1) tin shape, lid and colour equal the photograph at 10 s and
15 s; (2) one action, no second hand movement, no fingers on the
lid edge; (3) held 0.5 s, no text, no logo drawn.

## PM9: a fault, not a retry

Fault: product drift (catalogue fault 6), with edge morph (film fault
V1) where the label bends; a label that changes shape from the first
frame to the last frame also fails the hard truth gate.
Layers to change, in order: layer 3 spec (what holds: the label
parts, and the move that makes the label turn); layer 5 dialect (a
reference with a role, image to video from the real photograph, the
label area out of motion); then, if it still moves, the ladder: the
real label is composited, not drawn.
Change, one at a time: (1) restate the label parts in the same words
in every shot that shows them (rule 4.7); (2) shorten the clip and end
the move before the label fills the frame; (3) start from the real
photograph as frame 0 and name the label "unchanged"; (4) fall back
to composite for a hero or close label.
Why rewording is not the answer: the cause is how much change per
second the model must hold on a printed surface, not a missing
word; a reworded prompt keeps the same spec and the same layer, so the
same fault returns. A failed attempt changes one thing, or the shot;
never the same prompt twice; never a third try without the operator.
Accept: (1) the label equals the photograph at frame 0 and the last
frame; (2) no edge bends in any frame between; (3) the move ends
before the label fills the frame.

## PM10: two models, one spec

Model-free spec, 6 s perfume hand-off:
```
subject:  glass bottle, gold cap, label | holds: shape, cap, label;
          two hands, sleeves cream, no jewellery
action:   she passes the bottle across because he reaches for it
camera:   medium close, side-on, 1.2 m, locked -> same
lens:     85 mm, shallow depth of field
light:    window, right, soft, warm; one source
setting:  marble table, 0.8 m high; a vase at left
sound:    glass touching a palm, one breath of room tone
end:      bottle in his hand, label to camera, held 0.5 s
limits:   no words, logo or drawn label; label composited later
refs:     image 1: bottle photograph, role: shape and colour
```
Seedance 2.5 dialect: `mode` omni_reference (or image to video from
the accepted still); reference map in words with the role; time blocks
0 to 3, 3 to 6 s; `duration` 6; `resolution` 1080p; `bitrate_mode`
high; `aspect_ratio` 9:16 in the field; `generate_audio` set.
Veo 3.1 dialect: 4, 6 or 8 s, so `duration` 6; ratio 9:16 or 16:9
only; one start image (the first frame carries the bottle); quality
label chosen at the best tier (Higgsfield's label, not Google's); the
prompt opens "No subtitles. No captions. No music."; English prompt.
Must be identical: every spec field, the clause order, the same words
for each part that holds, the end state, the exclusions, the accept
rows, the 6 s length and the 9:16 ratio set in each field. Must differ
only: field names, how the reference is attached (a role map against
a start image), time blocks against one 6 s run, audio field syntax.
Estimate 2026-12-11: Seedance 6 s at 1080p, 96 credits, about USD
4.70. Veo 3.1 about 16 or 40 for 4 s by tier (tier unstated), so 24
or 60 for 6 s, about USD 1.18 or 2.94 [judgment, linear]. Quote
`/estimate` for each; price never ranks them.
Accept: (1) bottle shape and cap equal the photograph at both ends;
(2) the hand-off happens once, no extra fingers; (3) held 0.5 s on
the stated end.

## PM11: take apart sample P01

Reverse table (one still, 849 characters, only the opening shown):

| Field | Value | Status |
| --- | --- | --- |
| subject | T-shaped limestone pillar, about 5 m, faint arm and fox | read |
| figure | one small person at its foot, left of centre | read |
| frame | very wide, slightly low, anamorphic feel | read |
| light | cold dawn skylight, low mist, warm line on horizon | read |
| colour | muted teal and slate, one warm orange line | read |
| lens in mm, model settings beyond Sunburst, Low, 1344x752 | | unknown |
| rest of the prompt after the cut-off | | unknown |
| text | none; none asked | read |
| joins | none (one frame) | n/a |

Holds: shape of the pillar, one cold palette, one warm line. Idea (2
lines): a human-sized figure beside a monument sells scale; one warm
line against a cold field carries feeling. Intent, inferred: awe at
the scale of an old human act. Surface replaced: the era, the stone,
the carvings, the hilltop.
Fault carried: the carved arm looks laid on, not set into the stone;
mist at the far right looks pasted. Avoid: a developer's tower has no
carving; the same fault is any façade detail "stuck on". The façade
comes only from the client photographs (rule 3.10), never invented;
where a part must sit on a surface, say what holds it ("flush in the
glass line, shadow in the recess"); mist or haze described as thinning
to the horizon with no layered edge; look at the four edges.
Rebuild, layer by layer: intent: a buyer sees the tower is landmark
and human in scale, so enquires. Frame: very wide, low, anamorphic
feel, tower right of centre; a person left, small, back to camera, as
the scale marker, marked "AI person" or consented. Light: blue hour,
cold sky, one warm window line. Setting: a measured height only from
the client's figure, else "unknown". Exclusions: no text; no invented
signs. A visualisation is labelled as one.
Dialect: GPT Image 2.6 Sunburst, `quality` max (choose-the-model,
2026-12-10, outranks the older settings playbook's high), ratio in the
field, client photographs numbered with roles ("image 1 is the
façade: keep its geometry").
Estimate 2026-12-11: 1.75 credits, about USD 0.09 (floor); two
attempts. Accept: (1) tower geometry equals the photographs; (2) no
text, sign or seal in any corner; (3) one warm line only, no pasted
haze at any edge.

## PM12: a long film

Intent: a buyer sees the roastery is craft and warm, so orders the
tin. Nine shots, 40 s: 4, 5, 4, 5, 4, 5, 4, 5, 4 s (avg 4.4 s, a
cut every 4 to 5 s). Join rule: every cut lands on something copper
and round at frame centre (drum, tin lid, cup rim) [rule 2.4].
Beats, cause then effect:
1. A shutter is lifted by a hand; light crosses the counter.
2. Because light arrives, she throws the roaster switch; the drum turns.
3. She tips green beans into the hopper; they rattle down.
4. The drum empties into the cooling tray; steam lifts and thins.
5. The tray tilts; beans slide into the tin.
6. A palm presses the lid; it pops shut.
7. She sets the tin down and her hand leaves; held on purpose.
8. Grinder runs; a cup fills; the steam curls.
9. The real packshot, composited, label readable; held 1 s.

Shared design block (one per film, pasted unchanged at the head of
every shot): palette: copper leading on cream and charcoal; light:
window left, late morning, warm, constant; lens family 35 and 85 mm;
grade warm, soft contrast; holds: barista (dark hair tied back,
olive apron), copper drum with dents, the tin; sound motif: a soft
metal tap on each cut; exclusions: no words, no logo, no subtitles.
Continuity sheet: each shot names its entities and reference ids.

Spec, shot 4 (5 s):
```
subject:  copper cooling tray, beans, steam | holds: dented copper
action:   a paddle sweeps beans across the tray because the drum has
          emptied; steam lifts
camera:   close, overhead 45 degrees, slow push-in 0.1 m -> end tight
lens:     85 mm, shallow depth of field
light:    window, left, warm; steam lit from behind
setting:  walnut counter; tray 0.6 m wide, sets scale
sound:    beans sliding on copper, a hiss | silent: music, speech
end:      beans levelled, steam thinned, copper disc at centre
limits:   no hands in frame, no words; steam small and slow
refs:     image 2: tray photograph, role: shape and dents
```
Steam is a fluid fault risk: one action, slow, small; a hand is kept
out. Dialect: Seedance 2.5 reference to video per shot, 4 to 5 s,
`resolution` 1080p, `bitrate_mode` high, 9:16 in the field, audio on
for effects; chain at most three shots then reset from an approved
still; hardest shot (4) first. Happy Wan (to 45 s) is a candidate
for one pass, proof clip first [judgment]; Seedance for the held tin.

Order of checks before spend (all free, in this order):
1. Lint each shot: one action, one move, start and end, light, end
   state, sound, no banned filler, no count of small things.
2. Lint against the intent; every beat serves it.
3. Continuity sheet: no shot names an entity the sheet lacks.
4. References built and approved as stills; consent on file; tin
   photograph front-on and clean.
5. Sequence check on the plan: a new viewer state per shot, sound
   changes at every boundary, each join follows the join rule, the
   lead colour holds.
6. Before submit: roles, settings in fields, estimate within the plan.
7. A proof scene (shots 4 and 6) before the rest; count attempts and
   usable seconds.
Estimate 2026-12-11: 40 s at 1080p, 640 credits, about USD 31.36 a pass;
two attempts 1,280 credits, about USD 62.72; 20 per cent reserve [pricing].
Accept (film): (1) the tin and the barista are the same in all nine;
(2) every cut follows the join rule; (3) the label in shot 9 equals the
photograph.

## Pack files used (both parts)

generation-specialist: SKILL.md; frameworks/prompt-method.md,
prompt-method-2.md, prompt-reverse.md, film-prompt-anatomy.md,
film-lessons.md, higgsfield-recipe-seedance.md,
higgsfield-recipe-other-video.md, higgsfield-recipe-pictures.md,
picture-prompt-anatomy.md, picture-lessons.md, model-facts.md,
fault-catalogue.md, fault-causes-film.md, accept-rows.md,
gulf-method.md, gulf-method-voice-calendar.md, sound-method.md,
sound-method-beats-and-timing.md, sound-method-arabic-voice.md,
sample-patterns.md, makers-video.md, makers-video-google-grok.md,
makers-video-kling-minimax.md; playbooks/choose-the-model.md,
settings-and-cost.md, make-a-full-film.md, composite-or-generate.md,
people-and-consent.md; examples/rimal-film-three-shots.md; uae.md.
higgsfield: SKILL.md, pricing-and-estimates.md, seedance-2-5.md,
print-size.md, uae-use.md. Shared: motion-design/SKILL.md.
