# Words on screen, lettering and captions

Read before judging any word shown in a picture or film: titles,
prices, labels, captions, Arabic lettering. The rule of the plan is
that no asset asks a model for words on screen: lettering is set by
the renderer or the design tool, never drawn by a model [S12][S13].
Your job is to catch the word that arrived anyway, and to check the
words that were set.

## Words the model drew

Any letter, numeral, sign, badge, label or watermark in a generated
asset that the plan did not set is `TEXT-DRAWN`: refuse. A prompt
that puts words in quotation marks can make a model draw them; Google's
Veo page says to use a colon after the speaker's action and avoid
quotation marks (read 2026-12-14, page updated 2026-12-11) [S18603];
for pictures treat it as likely [judgment]. The cure is to remove them
from the request. Drawn marks that are unreadable and far in the
background of a shot are major; the same marks on the product, on a
person's clothing or badge, or in the first two seconds are critical.
[Severity](severity-and-the-budget.md) holds the tiers.

## Words that were set

- **Spelling and meaning**: compare as strings with the approved
  copy (the copy deliverable or the claims log). One changed digit
  in a price or a date is critical.
- **Legibility**: text contrast at least 4.5 to 1, at least 3 to 1
  for large text, which is at least 18 point, or 14 point bold
  (WCAG 2.2, 12 December 2024, read 2026-12-14) [S18602]
  (24 px, or about 19 px bold, on screen). A 14 px line is not
  large; time on screen long enough to read (see
  below); not cut off, not under an interface area.
- **Line length**: at most 42 characters on a wide frame and 32 on
  an upright one [judgment].
- **Reading time**: a leading streamer's style guide for Arabic
  subtitles sets up to 20 characters a second for adult programmes
  and 17 for children's, 42 characters a line, two lines at most
  [S18600], and a subtitle on screen at least 5/6 of a second and at
  most 7 [S18601]; the same guide lifts the limits to 23 and 20 for
  subtitles for the deaf and hard of hearing (SDH), which a social
  caption is not [judgment]. Read 2026-12-14; the Arabic guide's
  latest change is 19 December 2025. Short
  social captions are read on a small screen with the sound often
  off, so hold them to 17 a second and a two-second minimum for a
  full line [judgment]. A title or end card with words holds at
  least 1.5 seconds plus 0.3 seconds a word. An end card's hold follows the end-card rule
  below. The film editor owns the timing; you
  report text that cannot be read, with its timecode and the rate.

## Counting Arabic captions, and the order of fixes

The streamer's guide gives the limit per line; it does not say how
vowel marks or digits are counted [S18600]; it asks for vowel marks
only where their absence changes the meaning. The rule the pack uses
[judgment]:

- Count every letter, space, punctuation mark and digit as one.
- Do not count Arabic vowel and other marks: they are combining marks
  drawn on the letter and take no width [S64]. A line "46 with marks"
  that is 40 without them is 40.
- A Latin brand name or digits inside an Arabic line count one each,
  but measure the rendered line: if it is wider than a full line of
  Arabic letters at the same size and font, treat it as over.
- The reading rate uses the same count: counted characters divided by
  seconds on screen.
- **Which count: report both.** For any Arabic line near a limit
  (per line or per second) write the count with marks and the count
  without, and say which you used. Apply the stricter (the higher) to
  a pass or fail. Reason: the guide is silent on marks [S18600], and the
  conservative count cannot wrongly pass a line. A line over with
  marks and under without is returned for shortening, with both
  counts shown. The counting rule itself is [judgment] and stays as
  written until a primary source settles it; the lead decides the
  official counting rule.

Two speed guides can disagree (17 and 20 characters a second). Apply
the `stricter guide` (17) until the client rules in writing; do not
rule one guide away by destination. Run `node
skills/quality-reviewer/scripts/caption-timing.mjs caption <shot_s>
<text>`; it prints both counts and both rates.

When a line is over, the order of fixes follows the limit it breaks:

1. Re-count by the rule on the export; many "over" lines are not.
2. Seconds needed = counted characters / rate. Compare with the time
   on screen. Show the needed seconds against the shot seconds.
3. A limit per second (the speed) is not cured by a line break: a
   break fixes a per-line limit only. If the shot cannot be longer
   (the film editor says so), shortening the copy comes first: the
   copywriter and the Arabic editor, with the changed copy approved
   again and the claims log checked.
4. A per-line limit: break the line at a phrase boundary into two
   lines (two is the limit), no word changes; else split into two
   captions at a sentence boundary.
5. Give it more time if the cut allows (the film editor).
Never shrink the type below the legibility measure, and never strip
vowel marks the approved copy has; both change what was approved.

Worked (invented): a caption for a Ras Al Khaimah tile brand, 51
counted characters over a 2.5 s shot. At 17 a second it needs 3.0 s;
at 20, 2.55 s. Stricter guide: 3.0 s needed against 2.5 s on screen,
`fail`, 0.5 s short. The shot cannot lengthen (it is the pack shot on
the beat), and a line break would not change the speed. First fix:
shorten to 42 characters (2.5 s at 17), copywriter and Arabic editor,
approved again. Do not fix by breaking the line.

## End cards: hold by language

A plain end card, with no price or terms, holds the reading time of
everything on it plus 1 s, never under 2 s. A price or terms card
takes the longer sum below. The hold is worked from the reading speed the pack already uses for
captions (17 characters a second for social, 20 for adult programmes
[S18600]) plus a recognition allowance [judgment]. Where the UAE channel
or cinema gives its own sheet, that sheet governs.

- Reading time = counted characters (rule above) divided by 17 for
  social, or the platform's rate if it states one.
- Add 2 seconds for recognition; add 2 more for the price, the
  offer terms or a number a viewer must copy.
- A card with two languages holds for the longer of the two, not the
  sum, plus a phone number or web address held at least 4 seconds on
  its own [judgment].
- Arabic is counted in characters, never in words: a word can carry a
  whole English phrase.

- Give the hold for a single-language reader and for a bilingual
  reader; the bilingual card holds for the longer, not the sum.
- Check a Latin URL or number inside Arabic text for direction on the
  export (the bidi check above): "092" for 290 is a fail whatever the
  hold.
- Check the music tail ends inside the card: a bed that runs past
  the last frame is cut, a bed that stops before the card leaves a
  dead hold. The sound designer owns the tail.
- State the card's share of the film and weigh it against the story:
  `end-card share` = hold / film length. A hold that fits the reading
  can still take a fifth of a short film; say so, and name the choice
  (shorter copy, the number alone, or a longer film) with its owner.
  Run `caption-timing.mjs endcard <chars> [<chars2>] [--number]
  [--price] --film <seconds>`; it prints both holds and the share.

Worked case (invented): the Arabic tagline is 28 counted characters
and the phone number is 13. Reading 41 / 17 = 2.4 s, plus 2 for
recognition, plus 2 for the number = 6.4 s. A 2-second hold fails with
a gap of 4.4 s; the film editor lengthens the card or drops the
tagline from it, one change. In a 30 s film the end-card share is
21 per cent of the film: weigh it against the story before the card
takes a fifth of the time.

## Arabic lettering

- A model never draws Arabic: letters come out joined wrongly,
  reversed or invented. Any Arabic in a generated asset is refused.
- Arabic set by the renderer: check joins (no gaps, no isolated
  forms where joined forms belong), direction (right to left), no
  letter-spacing, digits as the brand's rule, diacritics only where
  the copy has them.
- **Always the automated checks**: Arabic lettering on screen is
  rendered, read back by OCR at the sizes shown and shaped glyph by
  glyph, then read by the panel (`docs/standards/automated-review.md`). Write
  `machine check pending: Arabic lettering at 00:12` and hold the
  area until both pass. Never say a person confirmed it.

## Arabic text mixed with other text

Where Arabic and Latin text or digits share a line, the layout tool
decides the order, and many tools get it wrong without a warning.
Look for these, each on the export, by the machine read-back and the shaping
check:

- A Latin brand name or "AED 290" inside an Arabic sentence that
  reads in the wrong order, or a price whose number and currency
  swap sides.
- Full stops, question marks, brackets and quotation marks that sit
  at the wrong end of the line, or an opening bracket that faces the
  wrong way.
- Digits reversed ("092" for 290) or mixed Western and Eastern
  Arabic forms in one line, against the brand's rule.
- A line broken in a place that splits a joined word or leaves one
  letter alone.
Refuse the export with the line, the string as it should read, and
the string as it shows; the designer fixes the direction setting.
The machine Arabic check and the reader panel confirm these too.

## Captions

- A spoken piece carries captions in the language spoken, word for
  word, inside the safe zone, with a sidecar file where the plan
  names one. Captions are the text equivalent of the audio for
  prerecorded video [S2].
- Check: caption text equals the timed transcript (string compare);
  each caption appears within about 0.2 seconds of its words
  [judgment]; no caption crosses a cut where the sentence does not;
  no more than two lines; the two languages are two sets, not one
  crowded frame.
- If the transcript is the only input for sound, a transcript error
  is first a question about the sound: ask the viewer which word was
  said before refusing a voice.

## Flashing text and effects

Titles or effects that flash more than three times in a second fail
the flash limit unless below the thresholds [S18602]; ITU-R BT.1702
gives guidance on photosensitive seizures for television [S5]
(the ITU page returned 404 on 2026-12-14; the line keeps its
2026-12-06 reading, [unverified]). Report
a flashing title with its timecode as a fail.

## Traps

- The streamer's limits are for a subtitle track, not a social caption;
  they are the strictest published figure the pack holds, which is why
  they are used [judgment]. Do not quote them as a platform rule.
- The 23 and 20 a second of the SDH section is not a licence: a caption
  for the hearing viewer follows 20 and 17 unless the client rules.
- A Latin URL or email set in an Arabic caption breaks the guide's own
  rule [S18600]; read it aloud in Arabic or put it on the end card.
- A percentage in a caption is spelled out in the guide [S18600]; on a
  price card the figure stays as approved. Name which rule governs.
- Old links rot: the id the pack first held for the Arabic guide [S18]
  now opens the English guide, and [S19] is the same guide as
  [S18601] read earlier. Check the page title before citing.

## Choosing

- Social reel, sound off: 17 a second, a two-second full line. Not 20,
  and not the SDH 23.
- Streaming or broadcast Arabic: the client's sheet, else 20 and 17.
  Not the social figures.
- Deaf or hard-of-hearing track: 23 and 20, every sound [S18600].
  Not trimmed copy.
- Title of a few words: 1.5 seconds [judgment]. Not the 5/6 floor.
- Price or phone number in frame: the end-card hold, not a caption rate.
- Client gives no figure: the stricter guide, written down. Not a split
  of the difference.

## Worked mini-example

A film's end card reads "Annual contract from AED 1,450" in the cut;
the approved line says 1,450 a year, billed once. Strings differ
(missing "a year"). Fail: a price without its period is a claim
change. Cite the claims-log row and the timecode; one change: set the
approved string; re-conform and re-review that frame.
