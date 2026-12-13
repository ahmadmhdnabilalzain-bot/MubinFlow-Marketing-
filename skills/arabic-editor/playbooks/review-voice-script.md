# Review a voice script before it is spoken

## Trigger

A script for Arabic speech (voice-over, spoken ad, reel narration, a
video's spoken lines) is ready to be sent for generation or to a
presenter. The review comes before any sound exists.

## Inputs

- The script with its English, if any, and the slot length.
- The Arabic brand sheet (`arabic-brand-sheet`): names, "Said as",
  numbers and formats.
- The `video-brief` the script serves.

## Steps

1. **Check the writing.** Run the review of written copy on the
   script's Arabic. Done when spelling, agreement and meaning pass.
2. **Check the ear** with the writing-for-the-ear framework: sentence
   length, one language per sentence, commas as pauses. Done when
   every breath group is counted and within the limit.
3. **Check every number**: written as words, in the right case, no
   digits, no "AED", no "م". Done when each number, date, time, price
   and phone number is words.
4. **Check every name**: spelled as the sheet gives it, vowelled where
   it can be read two ways, and listed. Done when each name has its
   mark or is confirmed unambiguous.
5. **List for the pronunciation dictionary** each name, place and
   brand word, with its "Said as". Done when the list exists and each
   line names who confirmed it.
6. **Mark what the automated check still must confirm**: how a name is said, the
   register of the voice, and the first generated take. Done when
   each is listed as "automated check".
7. **Write the verdict** in the result words of the
   [severity ranking](../frameworks/severity-ranking.md): pass (go to
   generation), pass with fixes, return or escalate, with the corrected
   script in Arabic.

## Decisions

- Register: write msa unless the sheet says a Gulf voice is approved by the
  attested-usage voice step; "dialect not verified" otherwise.
- A name the sheet lacks: ready only after the entry is added and
  confirmed; do not guess a reading.
- Script too long for the slot: cut, do not speed up; length numbers
  are in the media generation pack's Arabic voice file.

## Quality gate

The voice-script checklist passes and the verdict names every
"automated check" item.

## Output

Verdict, corrected script (Arabic with gloss), pronunciation list, the
confirmation list.

## Failure modes

- Saying the voice "will" sound right: the agent cannot know.
- Passing digits because a model "can read them".
- A script with a Latin brand name at the end of a sentence.

## Effort

About 20 minutes per 60 seconds of speech.
