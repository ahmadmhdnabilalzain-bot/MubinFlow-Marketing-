# Motion graphics and titles

Read when building lower thirds, name cards, on-screen text, simple
animation or logo stings. Arabic and bilingual rules are in
[arabic-titles.md](arabic-titles.md). Safe zones per platform are in
[platform-specs](../platform-specs/SKILL.md). Output: a title sheet
([artifacts-sound-and-delivery.md](artifacts-sound-and-delivery.md)).
After Effects is one example of a tool that holds these controls;
every rule here can be written as numbers for any editor or a
code-driven renderer.

## Title sheet first

Write the sheet row for every piece of text before animating. A row
is done when text, language, timing, box and style are all numbers
and names. Proof-read by the machine Arabic check and the reader panel.

## Lower thirds and name cards

- Show the first time a person speaks, for 3 to 4 seconds; 4 to 5 for
  a long name or a bilingual card. Re-show only if the person returns
  after 60 s or more. [judgment]
- Two lines: name (larger) and role (smaller), 8 words or fewer
  total; the role is the one that matters to this viewer.
- Place it in the lower third of the frame inside the platform's safe
  zone, clear of captions. Broadcast safe areas set the base: graphics
  inside 5 per cent from every edge of the 16:9 frame. [S7] Platform
  rules for vertical formats are in platform-specs.
- Time it as in "Timing to speech" below (in = word start minus 3
  frames); end it before the next cut or 0.3 s after the last word,
  whichever comes first.
- No emoji or decorations in a name card for a regulated sector.

## On-screen text

- Support the audio; do not repeat it word for word (captions are the
  exception; see video-production captions.md).
- Hold time: at least 1.5 s plus 0.3 s a word (rhythm-by-format.md).
- Size: for a 1080-pixel-wide frame, body text no smaller than 44
  pixels; hooks 64 to 96 pixels. [judgment]
- Contrast and stroke numbers: motion-numbers.md. Do not place text
  over a busy moving area.
- Lines: 2 lines at most. Characters per line is about the box width
  divided by half the font size: 936 / (0.5 x 44) is 42 at body size,
  and 936 / (0.5 x 64) is 29 at hook size. A subtitle line is 42
  characters at most on a wide frame and 32 upright, so upright captions
  take fewer than the box allows (video-production captions.md);
  larger text takes fewer again. [judgment]
- Numbers, prices and legal lines are copied from the approved copy
  and checked word for word at the end (final-check.md).

## Simple animation and easing

- Animate in 6 to 12 frames and out in 4 to 8 frames, counted at 24
  to 30 fps; at 60 fps double the counts. A cinematic film runs at 24,
  all other movement at 30 to 60. [judgment] The out is shorter than
  the in.
- Motion should accelerate out of rest and slow into rest. Use
  ease-out for entrances and ease-in for exits; linear looks
  mechanical.
- Slide distance 40 to 120 pixels; scale from 92 to 100 per cent; a
  fade of 6 frames alone is enough.
- Overshoot (a small bounce) only for playful brands, 5 per cent at
  most.
- One kind of motion per video; keep one easing curve across the
  series.
- No more than 2 simultaneous animated items.
- Flashing: the ITU guidance treats a sequence of flashes as harmful when more
  than three occur in any one second and the flashing areas together cover more
  than 25 per cent of the screen; fast cuts that make areas flash count the
  same. [S17] Sampled frames cannot count flashes: use input 13 (flashes per
  second and share of frame changed); without it the item is `not checked`; the
  viewer's report or an automated check confirms the finished file
  (`viewer-or-check`).

## Timing to speech

- A title that names a thing appears 0.1 to 0.2 s before the word or
  on it, never after. A title that states a claim appears on the
  word.
- Lock to the transcript times: a name card or label `in = word start
  - 3 frames`; a claim appears on the word's frame; `out = word end +
  hold`, and never later than the frame before the next cut.
- Animate on the beat of speech phrases, not music, when speech
  carries the content.

## Logo stings and end cards

- Logo on screen by the end of the first value moment; sting no
  longer than 1 s in adverts and 2 s in long videos. [judgment]
- A final end card holds the reading time of everything on it plus 1 s,
  never under 2 s (structure.md).
- Use the logo files as supplied; do not redraw or recolour. A
  brand file holds the clear space and the minimum size; if none
  exists, ask the client.

## Templates

- Build a template with named, editable fields (text, colour hex, in
  and out frames, language). One template per kind: name card,
  headline, price, call to action, end card.
- Store templates in the client's project template folder
  (media-management.md) with a version.
- A template carries its fonts and licences: a font needs a licence
  for video and for each client; confirm before use.
- Test every template with the longest name in the client's staff
  list and with an Arabic line.

## Failure modes

- A long name wraps to three lines: set shrink-to-fit with a floor of
  36 pixels, then shorten.
- A title behind the platform's interface (buttons, caption bar).
- A template that breaks with Arabic: test before delivery.
- Over-animation: more motion than words; cut it.

## Choosing

Craft practice [judgment]; confirm against the brief.

- A short title over a locked shot: a static title with a 3 to 6 frame
  fade; motion adds nothing at this length.
- A title that must survive a phone: the safe area and size rules above,
  checked on a vertical frame; a clean fade beats a flourish.
- A bilingual title: separate lines, each shaped (arabic-titles.md); one
  motion for both so neither lags.
- A price or offer line: static, held to the reading time; never animated
  letter by letter.
- A moving title on a busy shot: add a soft shadow or a band, then check
  contrast on the worst frame, not the best.
