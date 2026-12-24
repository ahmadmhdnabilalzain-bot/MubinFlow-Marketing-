# The method for kinetic type

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when words are animated, in a hook, a quote, a figure, a spoken
line shown word by word, or a title over footage. This file gives the
reasoning; the recipes, sizes and Arabic rules stay where they are:
[kinetic-type.md](kinetic-type.md), [type-led-pieces.md](type-led-pieces.md),
video-editing `motion-and-titles.md`, `motion-numbers.md` and
`arabic-titles.md`. Spine: [method.md](method.md). Numbers marked
[judgment] elsewhere stay so here.

Fits: reasoning about animated words: a hook, a quote, a figure, a spoken line
or a title over footage.

Not for: the recipes, sizes and Arabic rules, which stay in kinetic-type.md,
type-led-pieces.md and the video-editing files it names.

## The one law: type is read, not watched

Everything animated on a word costs the viewer reading time unless it
is finished before the reading starts. So the method for type is the
method for paying that cost on purpose. Four questions, in order.

1. **What must be read?** Cut the words until each remaining word
   carries the message. A hook of seven words is usually three words
   and a rest. The cheapest fix for a fast line is fewer words.
2. **When is each word needed?** From speech, from the music, or from
   the reading time of the line, whichever leads the piece.
3. **What moves, and what is the unit?** The smallest unit that can
   move without breaking the word: a block, a line, a word, never a
   joined-script character.
4. **When is it at rest?** The rest frame is where the reading time
   starts. Write it on the sheet; every later number hangs from it.

## Choosing the unit, with the reason

- **Block or line** is the default because the eye reads a line as a
  shape before it reads the letters; moving the shape keeps that.
- **Word** when speech leads: a word appearing on its spoken frame is
  heard and seen as one event, which is why captions timed to the
  transcript feel in sync and captions timed to a clock do not.
- **Character** only for a Latin hero word short enough that the
  whole stagger fits inside one beat. At 1 frame per character,
  12 characters is 12 frames, 0.4 s at 30 fps: past that the last
  letter lands after the viewer has already read the word, and the
  stagger became a delay. Joined scripts: never, because separating
  the letters separates the word
  ([method-arabic-and-gulf.md](method-arabic-and-gulf.md)).
- **Phrase** when speech runs above about three words a second:
  below the viewer's ability to take a flicker as an event, reveal
  two to four words as one. This is the same reasoning as the unit
  ladder, applied by rate.

## Finding the rest frame

The rest frame is the first frame on which the line moves less than
half a pixel per frame. It is later than the nominal end of the move.

1. Take the nominal length `L` and the curve.
2. Read the curve's progress at each frame from
   [easing-and-springs.md](easing-and-springs.md). Rest is the frame
   after progress passes 0.99.
3. For the standard curve over 12 frames, that is frame 10 or 11
   (the table gives 0.99 at frame 10). For other lengths, compute
   it from the curve; do not scale this figure.
4. Reading time starts there. A spec that starts reading time at
   frame in is wrong by the settling tail, and the viewer pays.

Why the half pixel: below it the eye registers no motion on a
frame 1080 pixels wide, so the line is read as still. The rule is therefore
about perception, and it carries to any frame size when the pixel
figure is scaled with the width.

## Timing a type beat, step by step

For a line of `n` words, spoken or silent:

1. **Speech-led:** word in-frame is the word's start minus 3 frames
   at 30 fps ([kinetic-type.md](kinetic-type.md)); 0.1 to 0.2 s early or on
   the spoken frame is the range, never after. The lead exists because the
   eye needs about a frame to arrive and a frame to resolve.
2. **Music-led:** hero words on beats, support on the half beat. At
   120 bpm and 30 fps a beat is 15 frames and a half beat 7 or 8. The
   viewer hears the beat before seeing the word, so a word one or two
   frames before the beat feels on it.
3. **Silent:** the line's reading time sets the hold; the entrance
   ends before it and the exit begins after it.
4. **Exit:** all lines of a beat together, or replaced by the next
   lead with a crossfade. A staggered exit adds a second reading task
   (the viewer watches words leave) just as the next beat needs
   attention.
5. **Never in the gap:** a pause in speech over 12 frames is held.
   New motion there tells the viewer something was said.

## Layout rules that cause most faults

- **Measure with the loaded font.** A fit-to-box measure made before
  the font loads gives widths that change once it does, so the line
  re-wraps mid-move
  ([in-code.md](in-code.md)).
- **Fixed box, transform scale.** Animate scale on a fixed box, not
  font size: font size changes the line's width and wraps its
  neighbours.
- **One group of type per layer group**, so a camera move or zoom
  carries text and background together.
- **Break lines before sizing.** Size is capped by width; the hook
  band is reached by breaking lines, not by shrinking the ask
  ([type-led-pieces.md](type-led-pieces.md)).

## Hierarchy in motion

- The hero word is largest, enters first and is on the beat.
- Support lines enter 6 to 8 frames after, at 60 to 80 per cent of the
  lead's amplitude ([choreography.md](choreography.md)).
- Ground type (a ghosted word, a texture of characters) never moves at
  lead speed and never carries information the lead does not.
- One emphasis at a time: a colour swap in 3 frames, the previous
  emphasis returning to base in 3. Two at once cancel.

## Type over generated or filmed picture

When words sit over a model's picture, the words are set in code and
laid on top; the model is never asked for them. The reasons are the
ones the pack gives for any text in a generated shot
([code-or-generation.md](code-or-generation.md)) and one more that the
samples show: in the template clips, the faults logged were mostly in
the picture or the joins, and few were in the words themselves. So:

1. Ask the model for a clear area: a plain wall, sky, a dark floor
   plane, held for the length of the line. Say where, in words.
2. Place text after, in the clear area, from the client's font.
3. Check contrast on three sampled frames, start, middle, end, over
   the picture, not over a flat box.
4. If the picture moves under the text, the text sits in a fixed
   position on screen, not in the picture's space, unless a track is
   built ([tracking-and-repair.md](tracking-and-repair.md)).

## Two languages and one piece

Direction is decided by the language that leads, and written once on
the sheet; see [method-arabic-and-gulf.md](method-arabic-and-gulf.md)
and `arabic-titles.md`. The unit rule differs by script (word or line
only for Arabic), so a spec that animates both languages has two unit
columns, not one.

## What the samples show about type

From the motion-graphics samples (marketing-studio template clips,
dated 2026-12-10, rows M07, M10, M13, M15, M16):

- **Letter dispersion marked cluttered (M07).** Likely cause: the
  unit was the character and the dispersal ran while the word was still
  needed. Fix: hold the word through its reading time, disperse
  after, or disperse a ghost copy and keep the real word still.
- **Background typography shifted perspective abruptly (M15).**
  Likely cause: ground type given a move of its own with no curve
  or length fixed, so it took lead speed. Fix: ground type drifts at no more
  than 1 per cent of the width a second, or stays still.
- **A flash to a blank white frame before the reveal (M13).** Likely
  cause: a join between two layers left a frame with neither.
  Fix: overlap the outgoing and incoming layers by 2 frames
  ([transitions.md](transitions.md)) and inspect every join frame.
- **A scrolling loop with a seam at card borders (M16).** Likely cause:
  the period of the loop was not a whole number of card widths. Fix: set
  the loop length to a whole count of cards plus gaps, and check the
  first and last frame for equality.
- **Sound on the type (M07, M10, M13).** All three rows record a beat
  or effects track with the cuts. In the animation samples, clips whose
  prompt named sound scored 5.6 on sound and the rest 3.4
  ([sample-patterns.md](sample-patterns.md)). In principle a word and
  a hit on the same frame read as one event; that is our reasoning,
  not a measured result.

Each is a single-clip observation by a viewer model, not a rule; the
fix column is our reading of the cause.

## Checks for a type piece

Run in this order; each names its input.

1. Every word is spelled as the client's text file has it
   (input: the text file; a machine can do this).
2. Each line's rest frame and reading hold (input: the spec).
3. Displacement per frame of moving type under the limit
   ([principles-as-numbers.md](principles-as-numbers.md)).
4. Contrast on start, middle, end frames (input: sampled frames).
5. No line inside the platform's unsafe zones (input: platform-specs).
6. Arabic rows: `automated check`, always.

## Failure modes

- A reveal still moving when its reading time begins.
- A staggered exit that costs the next beat its reading time.
- Hero and support moving together, so nothing leads.
- A fit measured before the font loaded.
- Letter-by-letter on a script that joins.
- An emphasis on every word, so none is.

## Choosing by brief

- A line read once (offer, price, claim): word-level reveal or a single
  fade, held for its reading time.
- A line read with music (lyric or beat piece): word on beat; keep
  Arabic whole-word ([Arabic and Gulf](method-arabic-and-gulf.md)).
- Captions: follow the caption rules and keep them readable over
  every frame; the style comes second to timing.
- A long line (over about 8 words): split into two beats rather than
  speed the reveal.
[judgment]
