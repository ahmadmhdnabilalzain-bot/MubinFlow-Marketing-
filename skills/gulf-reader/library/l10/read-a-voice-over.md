# Read a voice-over, a video script and its subtitles

Verified: 2026-12-14

## Trigger

Finished Arabic is meant to be heard or seen moving: a voice-over, a
reel or video script, subtitles, on-screen titles or a lockup (a logo
with its Arabic name). The author is the Arabic Language Editor or a
maker, never you. It adds to [read a piece](../../playbooks/read-a-piece.md)
and the example [Daleel reel read](../../examples/daleel-reel-read.md).

You are a model and cannot hear. You read the script as a speaker
would have to say it, and you ask the system for the audio read-back
(`docs/standards/automated-review.md`, "Audio read-back"). Say so in
the report limits; never say a voice "sounds right".

## Inputs

- The script with time codes if it has them, the English or brief, the
  signed sheet, the reader and the channel (feed, TV, radio, in-store).
- For audio: the generated voice's locale and name. Azure lists the
  UAE locale `ar-AE` with two standard voices, `ar-AE-FatimaNeural` and
  `ar-AE-HamdanNeural` [S9907]; a voice outside that locale is a limit
  to name, not a fault.
- Any on-screen text as its own list, with the frame it sits in.

## Steps

1. **Split the piece into four strands:** spoken, subtitle, on-screen
   title, lockup. Done when each line sits in one strand.
2. **Read the spoken strand aloud in your head, by breath.** Mark each
   sentence that needs more than one breath, a stack of three
   construct phrases (`إضافة`), or a pun that lives only in spelling.
   Rule: a spoken line is short and ends on its stress; starting point
   one idea per breath [judgment]. Depart for a formal announcement.
   Trap: copy written for the page, read out, sounds like a bulletin.
3. **Spell for the mouth.** Numbers, prices, times and dates are
   written the way they are said ([numerals and dates](
   ../../frameworks/numerals-and-dates.md)); a Latin brand name inside an
   Arabic sentence is flagged for how the voice will say it (as
   written, or in Arabic letters). Done when each such item has a note.
4. **Name the register of the voice,** from the brief, against
   [audience and channel](../../frameworks/register-by-audience-and-channel.md).
   A Modern Standard voice over a dialect caption, or the reverse,
   is a finding when the brief did not ask for it.
5. **Read the subtitles against the speech.** Same meaning, not word
   for word; no line that adds a claim the voice did not make. Check
   the two numbers a platform sets: Netflix's Arabic guide gives 42
   characters a line and up to 20 characters a second for adult
   programmes, 17 for children's [S9900]; those are streaming figures,
   and a phone-first social film is at most 17 a second, aim at 14. Count spaces
   in as a safe
   start [judgment]. Done when each subtitle has a count or "no time
   codes: not checked".
6. **Read hashtags and handles in the script** by
   [read hashtags and handles](read-hashtags-and-handles.md).
7. **Read titles and lockups as a viewer.** Name the language of each
   title, its direction, the order of a bilingual lockup (the order is
   a finding when the brief names a lead language), and any name that
   changes spelling between lines. Letter joining and OCR belong to
   the machine Arabic check; ask for it and say it is not yours.
8. **Ask for the audio read-back.** The transcript of the
   generated audio must match the script; every name and number the
   voice changes is a finding. No audio: write "script only".
9. **Return the verdict** by [mark findings](
   ../../playbooks/mark-findings-and-unsure.md): a sound-only doubt is
   `unsure` with the read-back named as the check.
10. **Write the why-not** (see Choosing).
11. **Quality gate** (below).

## Choosing

Pick the depth by what the viewer hears and where it runs.

- **Full: all four strands, read-back**. fits: a paid spot, a launch film,
  anything with a pun; does not fit: a 10-second story frame.
- **Script and subtitles only**. fits: an organic reel with captions; does not
  fit: a voice-over with names and numbers.
- **Titles and lockups only**. fits: a brand end-card; does not fit: a spoken
  line.

Near alternative and why not: the full read costs a read-back call per
piece; use it where a mispronounced name or number is public and
cannot be recalled. A script-only read of a voiced spot is rejected,
because the voice is where the pun fails.

## Quality gate

The read does not go back until all are true:

- every line sits in one strand and was read once for meaning, once
  for breath;
- every number, price and Latin name has a spoken note;
- subtitle counts are given or the reason they were not;
- the limits say a model read text and, if audio exists, which check
  heard it;
- a risky line (religious, royal, national, health) is
  `refused-risky`, not passed;
- the why-not field names the depth chosen and two rejected.
