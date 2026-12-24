# Kinetic typography

Read when the words themselves are the animation: a hook, a quote, a
statistic, a spoken line shown word by word. Title timing to speech,
reading time and caption styling are at home in video-editing
`motion-and-titles.md`, `motion-numbers.md` and video-production
`captions.md`; this file builds on them and adds what moves, how
fast and what never to animate. Arabic lettering rules are in
video-editing `arabic-titles.md` and creative-director typography.

Fits: a piece where the words themselves are the animation: a hook, a quote, a
statistic, a spoken line shown word by word.

Not for: title timing to speech, reading time, caption styling or Arabic
lettering rules, which are in the video-editing and video-production files it
names.

## Choose the unit

The unit is the smallest piece that moves on its own.

- **Block or line**: the default. A line rises as one object.
- **Word**: for speech-led pieces; each word's in-frame comes from
  the timed transcript.
- **Character**: only for a hero word of 12 characters or fewer in a
  Latin script, or a counter. Stagger 1 frame per character; spread
  at most 12 frames. [judgment]
- **Arabic and other joined scripts: never character, never
  letter-spacing animation.** Letters join; separating or tracking
  them breaks the word. Animate the word, the line or a mask over it.
  The machine Arabic check and the reader panel confirm the result (`automated
  check`).

## Reveal recipes (30 fps, standard decelerate unless stated)

- **Fade and rise**: opacity 0 to 1 (linear, 6 frames) with y +24 px
  to 0 (9 frames). The default for body and support lines.
- **Line mask**: each line sits in a box clipped to its line height;
  the text rises from below the clip edge, 100 per cent of the line
  height to 0 in 12 frames, stagger 3 frames per line. Clean and
  senior; the clip must include descenders, so the box is 1.3 times
  the font size at least.
- **Word pop**: scale 92 to 100 per cent plus opacity, 6 frames,
  for emphasised words only. Overshoot at most 5 per cent.
- **Typewriter**: one character every 2 frames (15 per second); a
  cursor blinks 15 frames on, 15 off, and the blink stops with the
  text. Latin only. For a long line the cadence is capped so the
  line finishes within its reading time.
- **Blur in**: blur 12 px to 0 with opacity over 9 frames; costly to
  render, so at most 2 objects at once. [judgment]
- **Underline draw**: a line grows 0 to 100 per cent of text width
  in 9 frames, from the reading start edge (right for Arabic).
- **Highlight sweep**: a bar behind the word grows over 6 frames;
  contrast of the word on the bar is checked at 4.5 to 1 in the
  last frame (video-editing `motion-numbers.md`).

Never: spin type, shake it, or reveal by random letter order; these
are decoration and cost reading time.

## Speed and legibility

- Moving type must be at rest before its reading time begins. A
  line is "at rest" when displacement per frame is under 0.5 px
  (the curve at 99 per cent). The entrance length counts from
  frame in, the reading time from the rest frame.
- Text that must be read while it moves (a crawl or ticker) goes at
  most 150 px per second on a frame 1080 pixels wide (scale by width
  over 1080) for body size, which
  is 5 px per frame at 30 fps. Above that, readers drop words.
  [judgment]
- Scale changes on text: no more than 8 per cent per 12 frames when
  the text is being read.
- Never animate blur or distortion on a line while the viewer is in
  its reading time.

## Words and speech

- Lock each word to the timed transcript (input 1 in video-editing
  `inputs.md`): word-level in-frame is the word's start frame minus
  2 frames. [judgment]
- A fast phrase over 3 words per second: group into phrases of 2 to 4
  words and reveal the phrase, not each word; per-word reveal at that
  speed looks like a flicker. [judgment]
- The word being said may be emphasised (colour swap in 3 frames or
  weight change); one emphasis at a time; the previous word returns
  to base in 3 frames.
- Pauses over 12 frames in speech: hold, do not animate anything
  new in the gap.

## Layout in motion

- Measure the line with the real font after it has loaded
  ([in-code.md](in-code.md)); a fit-to-box measure on an unloaded font
  gives wrong widths [S7][S9].
- Two or three lines at most per frame; larger hook text takes fewer
  characters per line (video-editing `motion-and-titles.md`).
- A word that changes size changes the line: reserve the space of
  the final size so neighbouring words do not jump. Animate with
  transform scale on a fixed box, not with font size.
- Keep text and its background on the same layer group so a camera
  move or zoom moves both.
- Safe zones and platform interface areas: platform-specs.

## Exit

All lines of a beat leave together in 4 to 6 frames, fade and 12 px
drift in the direction of travel; or they stay and the next beat's
lead replaces them with a 6-frame crossfade. A staggered exit looks
slow and costs reading time of the next beat.

## Worked mini-example

Tharwa Advisory, 16:9, 30 fps. Line: "Corporate tax registration: check
your deadline". Speech starts at frame 12 on "Corporate"; 2.8 words
per second so per-word reveal is allowed. Words in at transcript start
minus 2 ("check your" as one): 10, 18, 26, 34, 42. Each: fade and rise, 9
frames, y +24 px. Last word "deadline" gets emphasis: colour to the accent in 3
frames, held. Rest frame of the last word is 51; reading time for 6 words from
the video-editing formula starts there. Exit at frame 99, 6 frames, together.

## Failure modes

- Per-character stagger on Arabic: broken joins. Redo as word or line.
- Words enter after they are spoken (late by frames): the viewer reads
  ahead of the voice. Fix frame in from the transcript.
- A reveal still moving as the reading time begins.
- Font size animated, so the line re-wraps mid-move.
- A typewriter on a line too long to finish inside its own reading
  time.

## Choosing

- Block, line, word or character: block or line for body copy and most
  hooks; word when speech leads and the pace is under three words a
  second; character only for one hero Latin word or a counter, and
  never for Arabic. If the brief is Arabic, the choice is line, word or
  mask only.
- Recipe by brief: fade and rise for support lines at any level; line
  mask for a senior, calm hook (levels 1 and 2); word pop for emphasis
  at level 3 and 4; typewriter only for a Latin line that can finish
  in its reading time and suits the subject (a search, a form); blur
  in only when the render budget allows two objects at once.
- Video text against live text on a page: build video titles in the
  render; on a page keep the words as real text (searchable, readable
  by a screen reader, translatable) and animate the element. Splitting
  a page headline into per-letter elements breaks its reading for a
  screen reader unless the whole is labelled; [judgment] prefer a line
  mask on a page.
- Reveal or stay still: a figure, a legal line or a price appears and
  stays still; kinetic treatment belongs to the hook and the idea,
  not to the claim.
- Speech-locked or free: lock words to the timed transcript whenever a
  voice is present; free timing only for silent pieces.

Traps: a per-word reveal at over three words a second that flickers;
a reveal that finishes after the reading time starts; tracking
animated on any joined script; font size animated so the line
re-wraps.
