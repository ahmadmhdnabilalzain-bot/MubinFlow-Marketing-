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
that puts words in quotation marks can make a model draw them [S17];
the provider's own page says so for video prompts [S17]; for
pictures treat it as likely [judgment]. The cure is to remove them
from the request. Drawn marks that are unreadable and far in the
background of a shot are major; the same marks on the product, on a
person's clothing or badge, or in the first two seconds are critical.
[Severity](severity-and-the-budget.md) holds the tiers.

## Words that were set

- **Spelling and meaning**: compare as strings with the approved
  copy (the copy deliverable or the claims log). One changed digit
  in a price or a date is critical.
- **Legibility**: text contrast at least 4.5 to 1, at least 3 to 1
  for large text, which is at least 18 point, or 14 point bold [S1]
  (24 px, or about 19 px bold, on screen). A 14 px line is not
  large; time on screen long enough to read (see
  below); not cut off, not under an interface area.
- **Reading time**: a leading streamer's style guide for Arabic
  subtitles sets up to 20 characters a second for adult programmes
  and 17 for children's, 42 characters a line, two lines at most,
  and a subtitle on screen at least 5/6 of a second [S18][S19]. Short
  social captions are read on a small screen with the sound often
  off, so hold them to 17 a second and a two-second minimum for a
  full line [judgment]. A title of a few words needs at least 1.5
  seconds [judgment]. An end card with a price needs time to read
  the price and its period: at least 2 seconds, more if it carries
  a second language [judgment]. The film editor owns the timing; you
  report text that cannot be read, with its timecode and the rate.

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
The person who confirms Arabic lettering confirms these too.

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
the flash limit unless below the thresholds [S1]; ITU-R BT.1702
gives guidance on photosensitive seizures for television [S5]. Report
a flashing title with its timecode as a fail.

## Worked mini-example

A film's end card reads "Annual contract from AED 1,450" in the cut;
the approved line says 1,450 a year, billed once. Strings differ
(missing "a year"). Fail: a price without its period is a claim
change. Cite the claims-log row and the timecode; one change: set the
approved string; re-conform and re-review that frame.
