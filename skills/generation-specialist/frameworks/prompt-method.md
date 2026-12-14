# Prompt method (1 of 2): intent, beats, shot spec

Verified: 2026-12-10

Use for any prompt, for any media and any model. A prompt is never
copied; it is built from the brief in six layers, and only the last two
depend on the model. Part 2 is
[grammar, dialect and check](prompt-method-2.md); taking a reference
apart is [prompt reverse](prompt-reverse.md). How far the rows support
each rule, and where they contradict it, is in
[the evidence](prompt-method-evidence.md). Rows cite the sample
files in `docs/benchmarks/higgsfield/` by file and sample number (for
example `samples-seedance.md` SE01). The layer rule: each layer holds
only what it can decide, and nothing is written in a lower layer that
the layer above did not settle.

| Layer | Answers | Depends on model |
| --- | --- | --- |
| 1 Intent | what must the viewer feel, know or do | no |
| 2 Beats | what changes first frame to last, and why | no |
| 3 Shot spec | what is in each shot, in fields | no |
| 4 Grammar | how a spec becomes words any model reads | no |
| 5 Dialect | what one model family reads differently | yes |
| 6 Check | lint, pre-spend checks, fault to layer | yes |

## Layer 1: intent

Write one line: the viewer, the change in them, the proof they see.
"A parent sees the clinic is calm, so books" is an intent; "a nice
clinic film" is not.

- **Rule 1.1: one intent per piece.** Why: every later choice is judged
  against it; two intents get two half-answers. Row:
  `samples-seedance.md` SE01 runs five transitions on one idea
  (match on red or on a circle) and a held logo, so each cut serves a
  single rhythm.
- **Rule 1.2: name the proof the viewer sees, not the claim.** Why: a
  model draws things, not claims. "Calm" becomes a shot of an
  unhurried hand, a quiet waiting room, a held smile.
- **Rule 1.3: set the constraints now.** Brand colours, words allowed
  on screen (none from a model), culture, rights, who consented. Why:
  a constraint found at layer 6 costs a regeneration.
- Media: for sound alone, the intent names the feeling in the ear and
  what must be understood from voice and sound with no picture.

## Layer 2: beats

A beat is a change the viewer can see or hear, with its cause. Write
beats as cause then effect, in order, with a rough length each.

- **Rule 2.1: every beat is a change.** If nothing changes, it is a
  hold, and a hold is allowed only on purpose (a last held frame, a
  silence). Why: a hold with no purpose is dead time the viewer
  feels [judgment]; the anchor film holds on purpose, in shot 6
  (`sample-patterns.md`, point 8), and SE01 ends on a 2.5 s static
  hold after fast cuts.
- **Rule 2.2: cause before effect.** The window breaks because the
  armour passed it, not "windows break" (`sample-patterns.md`, point
  6). `samples-other-video.md` OT01 states the chain: the cat on the
  wall comes alive as a shadow and helps, ending on the stitch
  finished. Why: a model orders events by the order of words; a
  cause written first happens first.
- **Rule 2.3: one arc per take.** Two arcs in one take lose one
  (`fault-catalogue.md` fault 19). The rows qualify it: 29 long
  multi-shot rows (HA01 to HA09, CI01 to CI03, SE02 to SE04) average
  mark 8.5 and 2.2 faults a clip, so many beats in one clip work if
  each beat is one arc and the faults are expected and checked.
- **Rule 2.4: choose the join between beats.** A match on one colour,
  one shape, one sound, or a pose handed over. Rows: SE01 (matches on
  red and on circles: eye to lamp, plate to vinyl); OT06
  (`samples-other-video-2.md`) hard cuts every two seconds on a
  fixed rhythm; the anchor ends most shots on a cut cue. Why: the join
  is the only thing the viewer sees twice.
- **Rule 2.5: pace by count.** Beats per second set the feel: one cut
  every 1 to 2 s is urgent (SE01), every 2 s is steady (OT06), 5 s
  average is calm (the anchor). Say the count in the plan, not the
  adjective.
- **Rule 2.6: end state.** Every beat and the whole piece end on a
  stated state (the cup centred, the label facing camera, the hold).
  Why: the model has no end otherwise and drifts
  (`fault-catalogue.md` fault 18).
- Where samples disagree: CI01 (`samples-cinema-kling.md`) is a
  one-line title and the model invented a 20-shot film at mark 9.2;
  SE01 is a 4,000-character plan at mark 9. Both pass, but the title
  film cannot be repeated or checked against intent. For client work
  the beats are written, because a client piece must be redone one
  shot at a time. The marks are clustered and read the surface; use
  them as a hint, not a ranking.
- Media: a still is one beat held; its "beat" is the frozen cause
  (a hand just let go, steam mid-rise). A motion graphic's beats are
  states of the layout, each with an easing. A sound spot's beats are
  entrances in time: voice, effect, silence.

## Layer 3: shot spec

One spec per shot, model-free, in fixed fields. If a field is unknown
it is marked unknown, never filled by a guess.

1. **Subject and what holds.** Who or what, in visible parts, and what
   stays true: face, garment, label, shape. Rule 3.1: write parts the
   eye can check (five-fingered right hand, round shield with a raised
   centre), not adjectives. Why: the same words each time stop drift.
   Rows: `sample-patterns.md` point 3; HA01
   (`samples-happy-wan.md`) lists dress, tattoos, nail polish and
   bracelet as "held" per shot; SE02 holds the laptop matrix and room
   geometry (`samples-seedance.md`).
2. **Action and its cause.** One action, with what starts it. Rule
   3.2: one action per shot, one move per shot. Why: two actions in a
   few seconds is two chances to fail
   (`camera-and-motion-words.md`, rule 1).
3. **Camera.** Start framing, move, end framing, speed, and whether the
   lens zooms or the camera travels. Rule 3.3: state start and end.
   "Slow push-in, medium to tight on the lid" beats "dynamic camera".
   Row: OT01 pairs each beat with a size, a height and a move.
4. **Lens and framing.** Focal length or size, height, angle, depth of
   field. Rule 3.4: numbers where they exist ("85 mm", "eye height
   1.3 m"). Row: P01 (`samples-pictures.md`): very wide, slightly low,
   anamorphic feel, asymmetric weight.
5. **Light.** Source, direction, quality, time of day, colour
   temperature. Rule 3.5: one source per shot, kept the same across
   the shots of one piece (fault 14). Rows: P01 (cold dawn skylight,
   warm horizon); P35 (`samples-pictures-4.md`) soft high-key studio.
   For stills add which way shadows fall and the ground colour that
   bounces into them: shadow and reflection mismatch is the commonest
   still light fault (P11, P24, P36, P44).
6. **Setting.** Place, era, materials, scale markers. Rule 3.6: sell
   scale with things of known size (a bus shelter, a taxi), not
   "huge" (`sample-patterns.md`, point 2; P01's five-metre pillar
   beside a small figure).
7. **Sound.** What is heard in this shot, what is silent, any line in
   quotes with who speaks. Rule 3.7: sound inside the beat it belongs
   to. Rule 3.7a: every spoken line names its language, and for Arabic
   the dialect (Khaleeji or standard), in the same
   line as the quote; a bare "Arabic" is an unfinished field
   (`scores-hs-method.md` PM3, PM5). Why: clips naming sound scored
   5.6 on sound against 3.4 for clips that did not
   (`sample-patterns.md`). Rows: SE01 and OT06 give a sound per cut.
8. **End state.** The last frame, in words. Rule 3.8 as 2.6. Rule
   3.8a: for a shot with a high point, name two frames: the peak (the
   instant of most change) and the final image (what is left when it
   settles); the model then has both a target and a stop
   (`summary-rp1.md`, RP4 lesson 2) [to test on our samples].
9. **Constraints.** Brand, text, culture, rights, exclusions. Rule 3.9:
   no words, logos or Arabic lettering asked of a model; the clean
   area for them is stated instead.
10. **References.** Each with a job: this one is the face, this one the
    staging. Rule 3.10: a reference carries one role. Rows: P13
    (`samples-pictures-2.md`) takes a character and a staging
    reference; P51 (`samples-pictures-6.md`) numbers references for
    face, make-up, jewellery. Fault seen even so: P13's sofa has no
    visible weight, because the spec gave position but not the cause
    of the tilt. A reference fixes what it looks like, not what it
    does.
    In the rows a reference did not lower identity faults (23
    against 25 per cent) and VI10 shows one ignored: plan the use
    free (role per reference, frame check) and make no test clip.

### Rules the rows add

- **N1 Palette discipline.** State the palette, the leading colour and
  its ground, once per piece (74 rows credit it; OT06, P31, P47).
- **N2 One focal contrast.** Name what the eye lands on first in each
  shot and what it contrasts against (73 rows; CI01, HA03, P01).
- **N3 Surfaces.** Name two or three materials and one finish (48
  rows; OT07, HA06, P35).
- **N4 Corners.** A stray seal, signature or sign can appear unasked
  (P14, P18, P32, P40); ask for none, then look.
- **N5 Prove the unusual.** A frozen moment or a swap on moving
  objects can fail whole (A18, VI10); plan them free or as a post step.
- **N6 Ratio is a setting.** The plan block lists the ratio as a
  field with the other settings (length, resolution, mode); the
  prompt text never carries it, not even as "2.39:1" or "vertical".
  One rule, one reason: the field sets the ratio and the words are
  ignored or fight the field (`scores-hs-method.md` HS1: the plan
  said both).
- **N7 Three physical facts a shot.** Each shot carries three facts
  the eye can check: a pressure from the space (a narrow aisle, wind),
  a small action of the body (a thumb on a latch), and one sound or
  visual motif that returns. Why: facts steer the model; adjectives
  do not. From RP4; [to test], the repositories give no proof.
- **N8 Lines checkable on the output.** Write each line so a reader
  can answer yes or no on the finished clip: "calm" becomes "the
  hand moves under half a metre in the shot"; "fast" becomes "a cut
  every 1 to 2 s"; "consistent" becomes the end state of each stage.
  A line that cannot be checked is rewritten before launch (RP1).

### A sensory product: texture and hand-off beats

A scent, a taste or a fabric cannot be drawn, so beats make it visible
(`scores-hs-method.md` PM3). Give three: light (a window blind opens,
a beam crosses the glass), texture (smoke thins, oil beads, cloth
folds under a thumb), and hand-off (the last shot passes the eye to the
real packshot, composited, label readable). A scent film with light
only has no texture beat and no hand-off, and loses the sale.

### Spec as data

A shot spec is written like this, in any notes or in code; the fields
do not change with the model.

```
subject:  <parts> | holds: <what stays>
action:   <what> because <cause>
camera:   <start> -> <move, speed> -> <end>
lens:     <size or mm>, <height>, <angle>
light:    <source>, <direction>, <quality>, <time>
setting:  <place>, <scale marker>
sound:    <heard> | <silent>
end:      <last frame>
limits:   <brand, text, culture, rights>
refs:     <role: item>
```

### The method across media

- **Pictures:** camera and action collapse into a frozen moment; the
  spec keeps lens, light, setting, subject, end state, and adds frame
  space (where words will go) and exclusions (P01 reports none present
  because none were asked).
- **Film:** all fields; the move and the end state carry the most.
- **Motion graphics:** subject is a layout; "camera" is a move of the
  frame; light is a palette and contrast rule; sound is a beat grid.
  Typography is set in code, never by a model (`motion-design`).
- **Sound only:** subject is the voice or source; there is no camera,
  lens or light; the fields become voice (age, register, pace),
  space (room, distance), sound bed, effects with their causes, and
  the end (a silence length). Spoken Arabic needs a dialect named.

A multi-clip piece also needs the sequence check, in
[part 2](prompt-method-2.md), layer 6.

Next: [part 2](prompt-method-2.md).

## Choosing

Pick the depth of the method by the brief, not by habit:

- One picture, one subject, a known model: layers 1 and 3 only; write
  the spec, skip the beat list. Beats add words and no change.
- A film of more than one shot: all three layers; beats first, since a
  shot spec cannot repair a missing change from first frame to last.
- A product film with a hand-off or texture moment: add the sensory
  beats section; plain shot specs lose it.
- A batch of variants: write the spec as data and vary one field per
  row; free prose per variant drifts.
- A reference exists (a client's film or a competitor's look): take it
  apart first with [prompt reverse](prompt-reverse.md), then build.
- Near alternative: copy a sample prompt. Right only to study how a
  model reads; wrong for a brief, since a copied prompt carries the
  sample's subject and fault.

## Decision rule

Write intent in one sentence a client could sign. If it will not fit
in one, the brief is two pieces; split it before writing beats. If a
layer holds a decision the layer above did not settle, move it up.
