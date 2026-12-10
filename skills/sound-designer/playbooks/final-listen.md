# Final listen

Read before handing over, to say truthfully what was measured and what
was heard. You do not hear: a model reads numbers, spectra and
transcripts. Anything about how it sounds is a person's.

**Trigger:** the mix is exported.
**Inputs:** the export, the stems, the `sound-pass` so far.
**Output:** the `mix` section's checks and the "Still to confirm" items.

## Steps

1. Run the numbers on the export: integrated loudness, short-term
   maximum, true peak, loudness range for long films, the voice gap in
   speech, the mono fold. Done when each is a number in the pass.
2. Run the transcript check: speech-to-text on the export against the
   script, word by word. Done when every difference is explained or
   fixed.
3. Run the band check: stem energy under 200 Hz and above 5 kHz; a
   meaning carried under 200 Hz is flagged.
4. Run the continuity check: the level of each line against its
   neighbours, the seams of every loop, the first and last 0.5 s.
5. Write the not-heard list: which of these a person must hear.
   - the voice on a phone speaker and in earphones;
   - the Arabic reading (the `arabic-editor` reads; Gemini transcribes and rates
     the accent);
   - any low effect or swell;
   - the seam of every loop;
   - a trending or licensed track against the brief.
6. Hand the list to the `quality-reviewer` and mark "not heard" in the
   pass. Never write "sounds clean" or "heard and approved".

## Decision points

- All numbers pass and no one can listen: state it: "measured, not
  heard". Do not call it checked by ear.
- A number passes but the transcript differs: the transcript wins.
- A paid broadcast spot: the final listen is a person's (held).

## Failure modes

- Reading a pass as "heard".
- Checking the first ten seconds only.
- Measuring the timeline, not the export.

**Effort:** 15 minutes.
