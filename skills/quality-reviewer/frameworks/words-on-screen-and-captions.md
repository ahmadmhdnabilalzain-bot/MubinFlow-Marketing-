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
the cure is to remove them from the request. A shot with an
unreadable sign far in the background is major; the same sign on the
product or in the first two seconds is critical.

## Words that were set

- **Spelling and meaning**: compare as strings with the approved
  copy (the copy deliverable or the claims log). One changed digit
  in a price or a date is critical.
- **Legibility**: text contrast at least 4.5 to 1, at least 3 to 1
  for large text [S1]; time on screen long enough to read (see
  below); not cut off, not under an interface area.
- **Reading time**: at phone size, allow about 17 characters a
  second for adults as a ceiling for English subtitles and a slower
  rate for Arabic [judgment]; short titles need at least 1.5
  seconds [judgment]. The film editor owns the timing; you report a
  title that cannot be read, with its timecode.

## Arabic lettering

- A model never draws Arabic: letters come out joined wrongly,
  reversed or invented. Any Arabic in a generated asset is refused.
- Arabic set by the renderer: check joins (no gaps, no isolated
  forms where joined forms belong), direction (right to left), no
  letter-spacing, digits as the brand's rule, diacritics only where
  the copy has them.
- **Always a person**: Arabic lettering on screen is confirmed by a
  person (`docs/standards/quality-bar.md`, section 3). Write
  `person to confirm: Arabic lettering at 00:12` and hold the area
  until answered. The Arabic editor reviews every piece with Arabic.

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
