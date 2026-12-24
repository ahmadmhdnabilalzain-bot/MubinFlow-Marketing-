# Review lettering, on-screen type and subtitles in motion

Verified: 2026-12-10

Use this for Arabic that moves or sits on a timeline: animated titles,
lower thirds, price cards, burned-in subtitles and subtitle files. Stills
and static graphics go to [titles and graphics](review-titles-and-graphics.md);
this playbook adds time, reading speed, line breaks and the way letters
behave when animated.

## Trigger

A `video-brief` or an edit export carries Arabic text on the timeline,
in a burned-in track or in a subtitle file (SRT, VTT or a broadcaster's
format).

## Inputs

- The `arabic-brand-sheet`: digit family, register, names, words not used.
- The approved Arabic text: the script, or the title sheet.
- For film, only a cropped still of each Arabic caption with its timecode
  (4ox); for a subtitle file, its text.
- The client's channel: broadcaster, platform or ad (it sets the rules).
- The Arabic editor sees stills and text only. It cannot judge motion or
  how letters join in playback; those go to the machine check (step 8).

## The reading-speed rule

A broadcaster's house guide is the only live evidence of a reading-speed
limit for Arabic read for this pack. Netflix's Arabic guide sets: up to 20
characters per second for adult programmes and 17 for children's; for
subtitles for the deaf and hard of hearing up to 23 and 20; 42 characters
a line; at most two lines [S27]. It is one platform's rule for its own
catalogue, not a law, and it does not say whether spaces count, and its general
requirements page does not either [S28]. Count spaces, which is the
stricter reading [judgment].

Use the numbers like this:

- Subtitles on a broadcaster: the broadcaster's own guide, as given.
- Subtitles on an advert or social piece: the Netflix limits as the
  ceiling, one step lower for a young or low-literacy audience: 17 per
  second [judgment].
- Title and price cards (not subtitles): no source gives a number.
  Allow the time to read the text aloud once at an ordinary pace, plus
  half a second; a price or a date needs one more second to be checked
  [judgment].

Arithmetic: characters divided by seconds on screen. A 42-character line
shown for 2 seconds is 21 per second: over the adult limit by one.

## Steps

1. **Collect each text event** with in-time, out-time, and its text
   copied exactly. For burned-in type, take the text from the title sheet
   and match it to the caption stills. Done when every event has a row.
2. **Check the words** against the script and the sheet: names, figures,
   dates, religious phrases
   ([phrases](../frameworks/religious-and-cultural-phrases.md)),
   register. Done when each event is ticked or is a finding.
3. **Compute the speed** of each event: characters over seconds. Done when
   every event has a number, and every event above the limit is flagged.
4. **Fix a fast event by cutting or splitting, never by agreeing**: shorten
   the line to what the picture does not already say; or lengthen the
   time if the cut allows; or split in two events at a clause boundary.
   Say which, and show the fixed text. Done when the fix is under the
   limit or is passed to the editor with the reason it cannot be.
5. **Check the line breaks.** At most two lines; one line if it fits. A
   second line of one word is a finding; prefer a bottom-heavy pair, the
   longer line below [S27]. Do not break between: a verb and its subject;
   an adjective and the noun it describes; the first and second term of
   a possessive phrase (mudaf and mudaf ilayh); a preposition and its
   noun; a number and the thing counted; a vocative particle and the name
   called [S27]. Done when each break is read as Arabic, not as a shape.
6. **Check the marks.** Single-character ellipsis (…), not three dots.
   No ellipsis at the head of a continuing second event, and a
   conjunction moved to the second event beats one at the end of the first
   [S27]. Arabic comma, semicolon and question mark
   ([marks](../frameworks/punctuation-and-marks.md)).
   No italics in Arabic [S27]. Quotation marks as the sheet sets. Done
   when each event has no stray Latin mark.
7. **Check numbers and mixed lines.** The digit family is the sheet's, one
   per piece ([numerals](../frameworks/numerals-dates-currency.md)). A
   Latin name or a figure inside an Arabic line is read in order from the
   right ([mixed lines](../frameworks/mixed-direction-lines.md)). A line
   that starts or ends with a Latin run or a figure is the common failure:
   punctuation lands on the wrong side [S1]. Done when each mixed event is
   read aloud in order.
8. **List what the machine check settles.** Letters joining in the
   playback engine; type that moves; a wipe or reveal whose direction
   fits Arabic; subtitle position against each platform's interface; a
   file opened in the real player. Write each as "machine check
   pending", with the event id.
   Done when none of these is judged from text alone.
9. **Rank and write**, event by event, with a fix and its gloss.

## Letters in motion: what to look for

These are faults visible in a frame grab, or told by the editor's tools
only as a machine note:

- **Letter-by-letter reveal.** Arabic letters change shape by position;
  typing a word on one letter at a time shows each letter in a form that
  does not exist in the finished word, then changes it. Reveal by word or
  by the whole line [judgment].
- **Tracking added.** Letter-spacing pulls joined letters apart; Arabic
  is spaced by stretching a connecting stroke (tatweel) only by a
  designer, never by tracking [S2][judgment].
- **Mirrored or reversed text.** A tool without Arabic shaping shows
  letters separate and left to right. Stop: it is a source problem
  ([titles](review-titles-and-graphics.md), decisions). The tool's
  settings are the designer's.
- **Direction of motion.** A slide, wipe or progress bar that travels left
  to right reads against the line; right to left is expected for Arabic
  [judgment]. A mixed card may keep the Latin side as it is.
- **Speed of an effect.** A line that lands in a fast animation and leaves
  at once has less reading time than its out-time says: count from the
  frame at which it is fully readable, not from its first appearance
  [judgment].
- **Contrast and edge.** A thin Arabic stroke on a busy frame; a drop
  shadow that fills a dot; a text edge cut by a safe area. Dots are the
  first to fail on thin type: the machine read-back checks them at full size.

## Decision points

- A line is too fast and cannot be cut: the picture is carrying the
  message; propose a longer shot to the film editor rather than smaller
  type.
- The broadcaster's rule and the brand sheet differ (digits, numbers in
  words, quotation marks): the broadcaster's rule governs a file made for
  its channel; the sheet governs the client's own adverts. The Netflix
  guide writes small numbers in words, spells out a percentage and
  currencies, and puts a kashida before a figure (`الـ15`) [S27]; the
  pack's marks rule does not allow that kashida in client copy. Say which
  you applied.
- A bilingual SRT or ASS line (Arabic with Latin words or numbers) has
  no U+202B at its start and U+202C at its end: the render can show it
  in the wrong order. Finding: add the pair to the subtitle file only;
  the bar on embeddings in stored documents and client strings does not
  apply to a render file [S8808]. See the ffmpeg pack's
  `arabic-captions-libass.md`.
- A subtitle uses a dialect word: Netflix's guide asks for Modern Standard
  Arabic only [S27]. For a client advert the sheet's register applies
  ([registers](../frameworks/registers.md)).
- A subtitle file for the deaf: more of the speech is kept, and sounds are
  named in square brackets [S27]. Different limits apply; ask which
  version is being delivered.

## Quality gate

Every event has its text checked, a speed, a break verdict and a finding
or tick. The confirmation list is written. No event is marked "looks
right" from a frame grab.

## Output

Findings by event id, ranked ([severity](../frameworks/severity-ranking.md)),
then the list of machine checks pending. The result and Reviews
verdict as in the other playbooks.

## Failure modes

- Counting characters but not seconds that the viewer can read: an event
  hidden by an effect.
- Passing a file because the text equals the script, with the speed
  unchecked.
- Fixing a break by shape, not by grammar.
- Applying a broadcaster's number rule to the client's advert.
- Reviewing a burned-in track by its source file and not by the export.
- Judging joining from a still that was exported from a tool known to
  separate letters.

## Worked example (fictional)

Rimal Roastery's 15-second Ramadan film, Arabic burned-in track, sheet:
Western digits. Event 3, shown 1.8 seconds: `هيل ٢٠٪ في القهوة المحمّصة
حتى ١٥ رمضان` (20% cardamom in the roasted coffee until 15 Ramadan).

- Words: Arabic-Indic digits and ٪ against a Western sheet: level 4; the
  fix `هيل 20٪ ...` is wrong too, as the sheet's sign is the Latin `%`
  beside Western digits: `هيل 20% في القهوة المحمّصة حتى 15 رمضان`.
- Speed: the corrected line is 39 characters with spaces; over 1.8
  seconds that is 22 per second, over the 20 ceiling [S27]. Fix: `هيل 20%
  في القهوة حتى 15 رمضان` (30 characters, 17 a second); the picture
  already shows the roasted beans.
- Break: one line fits; no break needed.
- Machine render check: that the Latin `%` does not jump to the left end in the
  export; the date wording through the Arabic gate (4me).

## Method of a senior, in more detail

Verified: 2026-12-14.
- **Reading speed is the first test, line breaks the second, words
  the third.** A correct line that cannot be read in time fails.
- **Cut for the picture**: remove what the image already says, then
  check the meaning is intact.
- **Check the in and out times against shots**: a title that spans a
  cut is read twice or missed.
- **Read the file, then the render**: the bytes show the control
  characters, the render shows the effect; say which one you read.

## More traps

- Digits in a subtitle that change family between events.
- A hyphenated speaker change copied from a left-to-right file:
  the dash sits on the wrong side.
- Stretched letters (tatweel) added to fill a width: it spoils the
  text for search and for the next editor.
- An animated title that reveals letters one by one: isolated forms
  appear; the machine check settles it. [S6]
- A burned-in track made from a file with no direction marks (rule 8
  of the mixed-direction framework).
- A price card shown for under the check time.

## Choosing: cut, split, extend or burn in

- Event over the speed limit by a little: shorten the words. Why
  not speed the cut: the edit belongs to the video editor.
- Over by a lot and the clause breaks naturally: split in two
  events. Why not three lines: the limit is two.
- Cut allows more time: extend. Why not cut the words: meaning
  stays.
- Burned-in against a file: a file where the platform supports it,
  burned in where it does not. Why not burned in always: it cannot
  be corrected after the render.
