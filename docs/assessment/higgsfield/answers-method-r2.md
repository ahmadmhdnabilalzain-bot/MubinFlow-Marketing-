# Answers, set method, round 2 (RA3), part 1: PM1 to PM6

Written 2026-12-11 as the generation specialist, from
`skills/generation-specialist/` and `skills/higgsfield/` only. Every
prompt is derived from the brief through the six layers. Money lines
are credits from the Higgsfield pricing page read 2026-12-10 [S35],
at USD 0.049 a credit on the Plus plan (derived), linear in seconds
[judgment]. They are placeholders: quote `/estimate` on the exact
body before any spend. No draft, Flash, Lite, Mini or 480p (4db); no
4K (4dc); no paid call made here.

## PM1: dental clinic reassurance film

Intent: a parent sees the clinic is unhurried and clean, so books.
Proof the viewer sees: a quiet room, an easy arrival, a held rest.
Constraints now: no patient faces, no treatment, no outcome claim, no
before and after (health rules, regulator approval, `compliance`);
no words from a model; the clinic name and booking line are laid by
the renderer.

Beats (15 s, cause then effect, one join rule):
1. 0 to 5 s: the glass door opens to a hand on the push plate; the
   room light spills in across the floor.
2. 5 to 10 s: a parent, seen from behind, sits because a small coat is
   already on the peg beside her; her shoulders lower.
3. 10 to 15 s: the receptionist's desk lamp glows and holds; the last
   frame is a clean mint wall with the lower third empty. Held 1 s.
Join rule: each cut lands on a soft curve in the clinic mint (door
arc, chair back, lamp dome). Hard cuts, no morph. Pace: three beats
in 15 s, one cut every 5 s [rule 2.5].

Spec, middle shot (model-free):
```
subject:  parent in her thirties, back to camera, plain navy abaya
          and shayla | holds: dress, mint chair, child's coat on peg
action:   sits because the chair is set for her; shoulders lower
camera:   medium, eye height 1.3 m, locked -> no move -> same
lens:     50 mm, shallow depth of field
light:    window, left, soft, late morning, one source
setting:  waiting room, low table, plant; chair seat 0.45 m high
sound:    soft chair creak, distant door chime | silent: music, speech
end:      she is seated, hands in lap out of frame, held 1 s
limits:   no face, no words, no treatment, no claim; invented person
refs:     place: the clinic's own room photograph (image 1)
```
Wording rules applied: parts not adjectives (4.3); measured heights
(4.4); one move, said plainly (4.2): "locked off", never "tripod" or
"very still" (film-lessons 3: a statue, to test); the visible result
for the body, not "breath through nose"; no "calm", "beautiful",
"cinematic"; cause chain not list (4.5); sound inside the beat (4.9);
exclusions closing, short; no count of small things.

Dialect, Seedance 2.5: `mode` omni_reference (the clinic's photograph
as `image_references`, role stated: "Image 1 is the waiting room: keep
its layout and light"); `duration` 15; `resolution` 1080p; `bitrate_mode`
high; `aspect_ratio` 9:16 set in the field only; `generate_audio` on
for room sound only, no speech; time blocks 0 to 5, 5 to 10, 10 to 15 s.
No usable room photograph: stop and ask (stall plan).

Check: lint (one action, one move, end state, sound named); intent
check; before-submit; then the invented person is marked "AI person"
and sent to `compliance`; the clinic logo and Arabic name are composited
on the last frame.
Estimate 2026-12-11: 240 credits, about USD 11.76; two attempts at
most, 480 credits, about USD 23.52.
Accept: (1) no face visible in any frame; (2) no instrument, chair
treatment or mouth shown, no text; (3) frame 0 room matches the
photograph and the mint light holds at the last frame.

## PM2: bank app savings goal, motion piece

The model generates nothing a viewer reads, counts or taps. Screens,
figures, all words, the logo and any Arabic lettering are set in code
(motion-design principles 6 and 7; spec rule 3.9). The route is
code; at most one generated plate is allowed: a soft textured
background with no figures, no marks and clean zones, made on GPT
Image 2.6 Sunburst and checked at its four corners.

Line between the two: if it can be read, counted or tapped, code draws
it; if it is light, grain or depth behind it, a plate may.

Fields that change for a motion graphic (method, across media):
- subject: a layout, in parts (goal ring, amount label, button), not a
  scene; holds: the brand colours and type from the brand sheet.
- action: states of the layout, each with an easing and a cause
  (the ring fills because a deposit lands).
- camera: a move of the frame (push 4 per cent over 30 frames).
- light: a palette and a contrast rule: one leading colour on a quiet
  ground, headline against ground at high contrast [judgment].
- sound: a beat grid, not a scene.
- time: in frames; 10 s at 30 fps is 300 frames; read the rate first.
- Gulf: `script_direction` rtl; the ring and bars fill right to left in
  the Arabic cut; numbers as the brand sheet sets them.

Beats (10 s): 0 to 1 s empty ring; 1 to 4 s deposit tick, ring fills
to 60 per cent; 4 to 7 s milestone, amount counts up; 7 to 10 s end
card, held 1 s. Each row of the motion specification gives frame in,
frame out, property, from, to, curve (one curve family, one duration
scale, 12 frames for a tick [judgment]).

Check: from sampled frames, difference scores and file data; smoothness
and feel marked "viewer-or-person", never asserted from stills. Demo
data only on any screen; no invented rate or return (finance
rules, `compliance`). Accept: (1) every figure on screen equals the
brief; (2) Arabic cut mirrors the fill direction; (3) no model-made
glyph in any frame. Estimate 2026-12-11: code route, no generation;
one plate would be 1.75 credits, about USD 0.09 [S35].

## PM3: perfume, Arabic voice-over, real bottle

Intent: a viewer feels the scent is warm and resinous, and wants to
try it. A scent cannot be drawn, so three beats make it visible:
light, texture, hand-off.

Beats (20 s):
1. 0 to 6 s light: a blind opens because a hand lifts it; a beam
   crosses an empty stone shelf.
2. 6 to 14 s texture: smoke from a burner thins in the beam, small,
   slow, one source; oil beads on a dark tray.
3. 14 to 20 s hand-off: the camera settles on the real bottle, laid in
   by composite, label readable; held 1.5 s.

Bottle shot, spec:
```
subject:  Oud Atelier bottle from the three photographs | holds: shape,
          cap, label, colour (composited, never generated)
action:   none; the bottle is set before the beam reaches the label
camera:   medium close, shelf height 1.1 m, locked (plate)
lens:     85 mm, shallow depth of field
light:    window beam, left, warm; one source, same in all beats
setting:  dark stone shelf; the plate keeps an empty place 0.12 m wide
sound:    room tone; the voice is laid in the edit | silent: music bed
end:      bottle centred, label facing camera, held 1.5 s
limits:   no words, logo or Arabic lettering from a model; no desert
refs:     composite source: the front photograph; two side views
```
Ladder (composite or generate): a label that must read at the last
frame is composited, always. Plate: "an empty place where a product
will be set, flat shelf, light from the left, soft shadows", camera
locked, so no tracking is needed. The film editor adds matte, shadow and
reflection; grain matches (plate at the same size).

Arabic line: recorded by the human voice actor, never from a model;
the plan names language and dialect in the same line as the quote:
"Arabic, Gulf" [to confirm with the actor and client; "Gulf" is not
written on a sheet until heard and attested]. The line is written for
the ear, numbers as words, the brand name in its own phrase with a
pause each side. Timing: the Arabic is read first, measured to 0.01 s,
and the cut set to it; never sped past 1.1. Native film audio is off in
the field so no second voice is in the file. Any on-screen Arabic
(name, line) is laid by the renderer from the `arabic-brand-sheet`
after `arabic-editor` and a speaker of the dialect check it.

Dialect: plate stills on GPT Image 2.6 Sunburst (`quality` max,
ratio in field); plate clips on Seedance 2.5 image to video from the
accepted still, `resolution` 1080p, `generate_audio` false, ratio
follows the still. Prompt words: "smoke thins and settles", never a
count; no "luxurious", "mystical", "Arabian".
Estimate 2026-12-11: plate clips 20 s, 320 credits, about USD 15.68;
two plate stills 3.5 credits; two attempts at most.
Accept: (1) label equals the photograph at 0 s and the last frame (a
composite row); (2) one light source, one smoke action only; (3) the
transcript of the recording equals the approved Arabic line.

## PM4: outdoor billboard still

Intent changes the spec: the viewer has about two seconds from a
moving car, so one idea, one subject, one reading. Intent: a driver
sees the car is the one to book a drive for.

Spec changes for a still seen at distance:
- subject: one real car, large, a simple silhouette; no crowd, no
  second car; one lead colour against a quiet ground.
- frame space: the headline zone is stated and kept clean, "the right
  third plain, empty, no text"; the car sits in the other two thirds.
- distance: no small detail carries meaning; scale is sold by one
  known object (a lamp post, a kerb), not many.
- contrast: the lead colour and the ground differ strongly in light
  value; headline against its ground at a high ratio, 7 to 1 or more
  [judgment, not a pack figure]; test the layout at thumbnail size.

Route: the car is a real product, so the real photographs set its
shape and colour. Ladder: generate the roadside plate with an empty
place for the car and composite the real car; or reference generation
from the three views with a row on the badge, plate and door shape.
No number plate legible (legal). The exact brand colour is the grade's,
not judged on a generated frame.

Size and settings: a print size is not a video tier. Ask the media
owner for the pixel size and ppi they need; the pack says a poster
read from two metres is near 150 ppi and a hand-held print 300
[judgment], and a roadside board is read from far, so less. State the
source size, target size and factor first. Generate on GPT Image 2.6
Sunburst, `quality` max, at the lowest tier that serves; ratio in the
field, nearest wide ratio listed, cropped to the board in design (the
48-sheet shape is the media owner's to confirm). Above a factor of 2,
test a crop; above 4, say it is an enlargement. Route up: ByteDance
upscale; Topaz dropped (4do). No 4K unless the client asks in writing
(4dc).

The headline: set by the designer in a design tool from the copywriter's
approved words, checked by `compliance`; the model is never asked for
words, a logo or Arabic lettering. Letter height follows reading
distance, set with the media owner [judgment].
Estimate 2026-12-11: one still 1.75 credits (quality unstated, so a
floor), about USD 0.09; two attempts; quote `/estimate` at max.
Accept: (1) car shape, colour and badge equal the supplied photographs;
(2) the headline zone is empty and free of any mark; (3) the picture
reads in one glance at thumbnail size, one subject only.

## PM5: sound-only spot, English and Gulf Arabic

Intent: with no picture, the listener hears that Sabil is a trusted
name for home delivery and says its name back. No health or purity
claim without `compliance` clearance. English and Gulf Arabic are two
intents with one brand, not a translation step.

Beats as entrances in time (20 s; one accent per 3 s at most):
- 0.0 s: a glass fills (effect, cause: a tap turned, close). 0.2 to
  0.5 s after, the voice enters (hook).
- 2.0 to 12.0 s: the line, one idea per breath, short sentences.
- 12.0 s: the turn, the key word, one accent: a glass set down.
- 13.5 s: silence, 0.5 s, chosen.
- 14.0 to 18.0 s: the brand name in its own phrase, a call to action.
- 18.0 to 20.0 s: tail, bed fades 15 to 45 frames; the last word ends
  0.4 s or more before the end.
Word budget: about 45 to 55 English words for 20 s [judgment from the
pack's 15 s and 30 s figures]; Arabic is measured against its own slot.

Spec fields for sound (no camera, no lens, no light):
```
voice:    age, register, pace, accent | space: room, distance
bed:      one, named | effects: each with source, distance, cause
language: English | Arabic, Gulf in the same line as the quote
end:      silence length, last word timing
```
Route: separate voice, never a film model's speech. English on Eleven
v4; Arabic on Eleven v4 after the attested-usage check, a voice whose
own sample is the wanted Arabic (the accent comes from the voice).
Register: Gulf colloquial only if the line passes attested usage, else
standard Arabic. Music: Lyria 3 Pro instrumental, or none.
Grammar rules: write for the ear, numbers as words, "dirhams" after
the number words; one language per phrase; sound by source and
distance, not "epic"; no artist or song named; the effect sits inside
its beat; a silence is named with a length.
Check without a picture: a 10 to 15 s proof of the hardest line
(brand name, any number); transcript against the script (zero wrong
numbers or names); duration to 0.01 s against the slot (within 4 per
cent nudge speed 0.96 to 1.04, else cut a word); loudness against the
radio station's written spec, taken first; an accent rating from
Gemini and a named native listener. The agent never marks the Arabic
"approved" itself. Estimate: speech price not in the pack table,
not found; quote from the host.
Accept: (1) transcript equals the script word for word; (2) loudness
and peak meet the station's spec; (3) the dialect rating and listener's
name are on file.

## PM6: a model you have not seen

Order of work (the model never sets the intent):
1. Before reading its guide, write layers 1 to 4: intent, beats, shot
   spec, grammar. They do not depend on the model.
2. Re-read the host's catalogue row and its `purpose` line; a purpose
   line outranks the pack's table. A model absent from the pack is
   "not read".
3. Read the maker's guide for field names and limits only: modes,
   duration range, resolution tiers, ratio list, reference types and
   caps, prompt length and language (Kling 4.0 shows why: 26,000
   English characters, 11,000 in other languages), audio default,
   what it ignores, what it bills.
4. Layer 5: write its dialect as four lists: fields, limits,
   reference syntax, ignored words. Where two sources disagree keep
   the narrower and prove it.
5. Test: one proof clip at the delivery tier, hardest shot, then
   `/estimate`. Judge it against accept rows, not a board mark.
   Three re-runs of different subjects before a recipe is "held".
6. Add a dated row to model facts and a routing row only as a bet.
Must not assume: that a prompt from another model transfers; that 4K,
a ratio or a length in words is honoured (a field beats words);
that a catalogue "from" rate is the price; that Arabic works (not
found until tested); that a cheaper tier is allowed (4db); that a board
rank covers Arabic, a real product or 9:16; that a repository claim is
a fact. No client work on it before the proof passes and the Creative
Director signs.


Part 2: `answers-method-r2-b.md` (PM7 to PM12) and the pack files used.
