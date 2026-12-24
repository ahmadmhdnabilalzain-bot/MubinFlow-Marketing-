# Sample patterns: animation and motion graphics

Verified: 2026-12-10

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Use when a piece is animated (a cartoon, an illustration, paper or ink,
2D, 3D) or is motion graphics (type, callouts, collage, product motion,
logo build), whether it is made in code or asked of a film model, and you
want the bar the owner set. Evidence and rows: the
animation and motion-graphics sample benchmarks in `docs/benchmarks/`. For
cuts in real-camera film see
`skills/generation-specialist/frameworks/cut-cues-and-carry-over.md`.

Fits: an animated piece (cartoon, illustration, paper or ink, 2D, 3D) or
motion graphics, made in code or asked of a film model, held to the bar the
owner set.

Not for: the evidence and rows themselves, which are in the benchmarks in
`docs/benchmarks/`.

## The anchor and what carries over

The owner's reference is a 45 s, 1080p film with nine shots and a dense
track [S80]. It is live-action in look, but five of its habits are the
habits of good animation and motion graphics too:

1. **A plan before the shots**: format, shot count, then design, then
   per-shot lines. A piece with no plan is a piece with no rhythm.
2. **The design written as visible parts**, repeated wherever the part
   shows, so the subject cannot drift between shots.
3. **One colour leads a quiet field.** Brick red on cold grey there; one
   accent on a flat ground here.
4. **Every shot hands over to the next** and ends on a cut cue.
5. **Sound is designed, not added**: each hit has a sound, and a beat of
   silence is used as a beat.

The viewer model marked the anchor 6 of 10, the same as a typical clip,
so its mark cannot set the bar. Use the checks below and a blind model viewer
looking at frames [S81][judgment].

## Quality bar

- **Anchor (our 10):** the five habits above, plus no fault below.
- **Ship (7 to 8):** the style is one style in every frame; the subject is
  the same in its first and last frame; every word is correct and legible
  (set in code or in post, never asked of a model); each motion has a cause
  and a landing; sound lands on the cuts; the edges of cut-outs hold.
- **Redo (5 or lower):** any fault in the list below, or a flat overlay
  sliding over a still where the brief asked for life.

## Animation patterns (stylised film, cartoon, illustration)

Seen in the better of 125 animated samples [S81]:

- **Style lock first, in a line.** "Hand-painted picture-book style, soft
  snow, warm colours", "sumi-e ink, black, cream and burnt ochre",
  "retro low-poly", "flat design, rounded shapes, dark navy background".
  Then "keep the same red squirrel, white hare and gentle moose
  throughout". Both lines are repeated after any cut [S81].
- **Name the references and their order** when several are supplied: "the
  film must begin with image 1; use the rest as visual anchors, not as
  keyframes" [S81]. Cheaper to hold than describing a character again.
- **Make each action easy to see**: one action a beat (0 to 5 s, 5 to 10 s),
  large, with a clear start and end. Fast, crowded action is where the
  samples floated or warped.
- **One continuous move or hard cuts, said plainly.** "One continuous
  unbroken camera move, no cuts" produced the cleanest ink-style clip
  seen; a stylised piece that mixes cuts and slow moves needs the cut
  cue written in [S81].
- **Craft looks are safe looks.** Paper cut-out, stop-motion and shadow
  puppet suit a film model because the jerk of the medium hides small
  timing faults; photoreal smoothness hides nothing [judgment].
- **Sound in the same line as the picture** (engine noise fading to a
  crowd). Of 83 clips with a prompt shown, those that named sound scored 5.6 on
  sound and those that did not, 3.4 [S81].
- **No studio's or artist's name goes in a prompt** (5ap). Describe the look in
  words (flat vectors, rounded shapes, golden hour) and do not imply a
  studio or artist made or approves the work.

## Motion graphics patterns

Seen in the 24 motion-graphics samples (reel templates, collage presets,
product-motion templates) [S81][S82]:

- **Presenter plus insert.** A split screen or a cut between a talking
  head and a card of graphics, with the callout timed to the word. This
  is the commonest working format; its faults are mouth jitter and text
  that overlaps the face [S81].
- **Sticker and paper collage.** Cut-out figures on a textured paper
  ground with line accents and detail insets. The best ones keep the
  subject moving a little (a hop, a spin); the weaker ones slid flat
  overlays over a still and read as dead [S82].
- **Product motion with callouts.** A hero object, short callout words
  in a mono face, a hard beat on each. Set the words in code (see
  [kinetic type](kinetic-type.md)); the model draws only the object.
- **Line to logo.** A line drawing morphs into the brand mark; works when
  the final mark is composited from the real file, not drawn by a model
  (see [logo reveals](logo-reveals.md)).
- **Kinetic type with sound effects.** Letters disperse or snap into
  place on a sound hit; the sample's own fault was clutter, so hold each
  word for its reading time first [S81].

## First-check list (24 MG and 125 animation samples) [S81]

- Texture warping, flicker or shape morph on a moving edge: about half of
  the motion-graphics clips and nearly half of animated clips.
- Edge or contour instability on a cut-out: seen in collage clips.
- Floaty or weightless motion: about one animated clip in four.
- Hands and limbs: about one in five.
- Mouth jitter on a presenter: about one in ten.
- Garbled text: rare, because most samples had none; the rule stands.

## How to reach the bar

1. Write the plan: whom it is for, what it must change in them, the script
   scene and why this one; then format, length, beats, style line, lead
   colour and the design in visible parts.
2. Decide what the model draws and what code draws: pictures and motion by
   the model, words, marks, numbers and callouts by code.
3. Time the sound with the picture before the render; leave one beat of
   silence on purpose.
4. Check the first and last frame of each beat against the design block;
   check every word; have the listening tool hear the sound alone.
5. Redo one beat, not the whole piece.

## Choosing

- Code or a film model: code for type, charts, product screens and
  anything that must be exact and repeated; a film model for
  atmosphere, camera moves and stylised film the brand cannot
  draw by hand ([code-or-generation.md](code-or-generation.md)).
- Which pattern: pick the one whose subject, motion and length match
  the brief, then change one attribute at a time; a mix of three
  patterns is a new unproved style.
- Pass the first-check list before polish: a piece that fails it is
  rebuilt, not fixed with effects.
- Bar or taste: the owner's bar is the reference; where a pattern
  conflicts with the brand sheet, the brand sheet wins.

Traps: copying a sample's surface without its structure; judging a
pattern from one frame; adding motion graphics layers to cover a weak
idea.
