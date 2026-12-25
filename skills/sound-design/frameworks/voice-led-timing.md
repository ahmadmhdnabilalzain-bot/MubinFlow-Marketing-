# Voice-led timing

Read when a voice-over is replaced (English to Arabic, or a new take of
the same language) and the picture was cut to the old one. The film
follows the voice: scenes, captions and sound cues move to the new
lines, and nobody re-times by hand. Numbers are starting points.
[judgment]

## When to re-time

- The voice changed length: a language version, a new take, a cut
  script. Arabic and English never share a timing; see
  [pace and breath](pace-and-breath.md).
- The picture is cut to the voice, not to music. A film cut to a beat
  grid keeps its grid; follow
  [beat grid and sync](beat-grid-and-sync.md) instead.
- Not when only the speed changed by under 4 per cent: nudge in the
  edit. Over 8 per cent, the voice is wrong, not the picture; see
  [pace and breath](pace-and-breath.md). [judgment]

## What the film needs first

1. The script split into lines, each with an id (`l1`, `l2`).
2. Each scene and caption clip says which line it follows: the
   composition's `anchors` map (clip id to line id). A clip with no
   anchor is not moved.
3. Each sound event that belongs to a scene says its line (`line` in
   `soundEvents`). A bed or an event with no line stays at its time.
4. The new voice's timing per line, in seconds, from the edit suite's
   transcript: when the line starts and when it ends.

Done when every scene clip has an anchor and every line has a timing.

## The rules the re-timer keeps

- A scene holds from its line's start to the next line's start, so a
  pause stays on the picture before it. The first scene starts at
  frame 0; the last keeps 0.6 s after the last word.
- A scene holds the picture for at least 1 s and at most 8 s. Under 1 s
  a viewer cannot read it; over 8 s it goes slack on a phone. [judgment]
- Captions and sound cues keep their place inside the scene in
  proportion: a hit that landed halfway through a scene lands halfway
  through the new one.
- A transition follows the clip that comes in; the clip going out is
  held to the end of the transition.
- The tool refuses, naming the line, when a line has no timing, when a
  voice line has no scene, when two lines overlap, when a scene would
  fall outside its hold limits, or when a sound would land outside the
  film. It then changes nothing.

## Choosing when it refuses

- A scene too short: the voice line is under 1 s on its own. Merge it
  with the next line in the script, or ask for a slower read; never
  shorten the hold limit.
- A scene too long: the voice is over 8 s on one picture. Add a second
  scene on the same line (give both the same anchor): they share the
  line's window in proportion.
- A sound outside the film: its line moved past the end. Move the
  event to a line that is inside, or drop it.

## What to check after

1. Check the word times against the rendered film. A cut should land on the
   first word of its line, within one frame (0.033 s at 30 fps).
2. Camera moves and finish steps carry no anchor and are not moved; the
   report names each. Re-time them yourself against the new scenes.
3. Captions: the words scale with their scene. Check each against the
   voice; a word-timed caption from the transcript replaces the scaled
   one.
4. A rise or whoosh cannot be longer than the kit allows (60 frames); a
   longer scene needs the effect placed at the scene's end, not
   stretched.
5. Run the mix again and check loudness against
   [levels, ducking and bands](levels-ducking-and-bands.md). New
   lengths change where the music ducks.
6. Keep the old film's version for the client until the new one is
   approved.

Guidance for a producer, not a promise of results; the re-timer moves
frames and does not judge the story.

Mini-example: an English film of 3 lines, 9.4 s of voice, becomes
Arabic with 13.2 s. Line 2 starts at 4.9 s instead of 3.5 s. Its scene
starts at frame 147 instead of 105, its caption words stretch with it,
and its whoosh, set on the line's first word, moves from 3.5 s to
4.9 s. Line 3 now holds 4.4 s of
picture, inside 1 to 8 s, so nothing is refused.
