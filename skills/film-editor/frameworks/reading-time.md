# Reading time and timing words with the voice

Verified: 2026-12-14

Read to time any words that appear on screen: a headline, a caption, a
price, a legal line, a name. How a title is styled and set in Arabic
belongs to the [video-editing](../../video-editing/SKILL.md) pack (its
Arabic titles file) and the [motion-design](../../motion-design/SKILL.md)
pack; this file is the timing.

## The hold

- English: 0.3 s plus 0.25 s a word. Arabic: 0.3 s plus 0.3 s a word.
  Hold the longer of the two for a bilingual line, plus 0.5 s.
  [judgment]
- At 24 fps: four English words need 1.3 s (32 frames); four Arabic
  words 1.5 s (36 frames).
- A text with a number, a price or a date adds 12 frames.
- Floor: no line is on screen for less than 20 frames at 24 fps (5/6 of
  a second, the shortest subtitle Netflix allows [S4]); a one-word line
  still holds 20.
- Check the characters too: hold at least the line's characters (spaces
  included) divided by 14 a second. Take the longest of the word hold,
  the character hold and the floor. [judgment] Example: "محمّصة قبل
  أيام، لا أشهر" has 5 words (1.8 s, 44 frames) and 22 characters
  (1.6 s, 38 frames); it holds 44.
- If a mandatory line (price, claim, legal) cannot hold its time,
  shorten the line, move it to the caption, or lengthen the end. Never
  shorten the hold.
- A title or end card holds at least 1.5 s plus 0.3 s a word. An end card
  holds the reading time of everything on it plus 1 s, never under 2 s. A
  film's hero title holds 3.5 s and its studio mark 3 s.
- An end card with a price or terms takes the longer sum instead: counted
  characters / 17, plus 2 s to recognise it, plus 2 s for the price or
  terms (words on screen (
  `../../quality-reviewer/frameworks/words-on-screen-and-captions.md`)).

## Subtitle limits for longer lines

Where a line starts and ends against audio and cuts, and when to
close a gap: [subtitle timing](subtitle-timing.md). Netflix's guides
set a floor of 5/6 of a second and a ceiling of 7
seconds for a subtitle, two lines at most [S4]; its Arabic guide sets 42
characters to a line, and 20 characters a second for adults and 17 for
children's programmes [S3][S4001];
Prime Video's general guidance is 17 and 13 [S4004]; Paramount caps
18 [S4005]. The 5/6 second floor and 7 second ceiling are general to
Netflix [S4003]. The dated table is in the video-production
`captions.md`. These are television limits for a viewer with nothing
else to watch. A short
vertical film is read on a phone, so keep to:

- one or two lines; 24 to 28 characters a line for Arabic and 28 to 32
  for English;
- a reading speed of 14 characters a second as the aim and 17 as the
  limit on a phone film; a streaming or broadcast file takes its own table
  (Netflix 20 adult, Prime 17). A subtitle stays at most 5 s upright, 7 s
  wide. [judgment]
- line breaks at phrases, never between a word and its particle or a
  name and its title. Arabic breaks stay with the right-to-left order [S17].

## Timing against the voice

Speech comes as a generated voice asset before the picture is cut. The
edit suite cannot time words [S19]; the voice adapter's Scribe call gives
word times (`packages/media-gen`, `stt-scribe.ts`). Use them where you have
them, else loudness and silence:

1. Find each phrase's start and end from silence gaps of 0.2 s or more
   in the voice file; the gap is the phrase boundary.
2. Put the on-screen text on the phrase it carries: in 0 to 3 frames
   before the first word, out 6 to 12 frames after the last word, but
   not before its reading time is done.
3. Where the voice is faster than reading, the text holds longer than the
   voice; the picture holds with it, not the other way round.
4. A claim, price or number spoken is also on screen, so a muted viewer
   gets it ([sound off](sound-off.md)).
5. Mark the word-level timing `automated check` when a line is dense,
   since you timed it from phrases.

## Words and picture

- A word appears on a cut, not between cuts, when it can: a change of
  picture and a change of word together read as one beat.
- Never let a title cross a cut mid-hold; move the cut by up to 6
  frames inside the plan or move the title.
- Words stay inside the platform's safe zone, from
  [platform-specs](../../platform-specs/SKILL.md).
- Bilingual: one language burned in, the other in the caption or a
  second file, unless the plan says two on screen.
- Do not animate Arabic letter by letter: joining breaks. Animate a word
  or a line as a unit [S17].
- A Latin word or number inside an Arabic line keeps its own direction
  [S18]; look at every such line after render.

## WCAG and captions

Captions are needed for prerecorded video with sound [S5]. A burned-in caption
does not let the viewer resize or switch it off; deliver a caption file too
where the platform takes one. The Arabic must pass the gulf-reader's
attested-usage check (`../../gulf-reader/frameworks/attested-usage.md`) before
release.

## Failure modes

- Words that vanish before they are read: lengthen to the table.
- A line that sits under the interface's buttons: move it.
- Caption timing that drifts after a re-cut: rebuild it from the
  locked cut every time.
- A label that reads "hook" the way the editor named it, in the file name
  or the frame: strip working labels before export.

## Settings read today (Netflix timed-text guides)

- 42 characters a line, two lines at most, adult speed up to 20
  characters a second and children's up to 17 [S12701].
- An event is on screen for 5/6 of a second at least and 7 seconds at
  most [S12702] (5 s at most upright). On a phone aim at 14 characters a
  second and never pass 17 [judgment]; the television limit is a ceiling,
  not the target.
- Arabic line length is not given by the English guide; 24 to 28 here is
  the pack's own rule [judgment].

## Traps

- Applying a television ceiling of 20 characters a second to a vertical
  film read on a phone with the sound off.
- A line that is long enough for the word hold but not for the characters
  (an Arabic line with long compound words).
- Holding by the voice: a fast voice shortens the hold below reading time.
- Timing a bilingual line by its shorter language.

## Choosing

- **The word hold** fits short titles and prices; **the character hold**
  fits long Arabic words; the longest of the two and the 20-frame floor
  is used and written in the row.
- **Burn-in** fits a vertical social film with a silent viewer; a
  **caption file** fits a film with a platform caption track and a viewer
  who may resize; both fit a film that goes to both.
- **Phrase timing from silence** fits a draft; recogniser timing (see
  [auto-captions](../playbooks/auto-captions.md)) fits any dense line;
  cutting the hold is never the fix.
- **One language on screen, one in the file** fits most UAE social films;
  two on screen fits only a brief that says so, with the longer hold plus
  0.5 s.
