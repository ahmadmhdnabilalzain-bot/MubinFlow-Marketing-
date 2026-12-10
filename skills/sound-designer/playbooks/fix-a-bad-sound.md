# Fix a bad sound

Read when a mix or a generated sound fails a check or a reviewer's note.

**Trigger:** the `quality-reviewer` or the `film-editor` returns a note,
or your own check fails.
**Inputs:** the note, the `sound-pass`, the stems, the asset records.
**Output:** a changed `sound-pass` with the cause and the fix named.

## Steps

0. A client's spoken note: restate it first (see
   [client feedback repair](client-feedback-repair.md)).
1. Name the symptom in the reviewer's words and in a measure: "voice
   buried" is a gap in dB; "harsh" a band; "wrong word" a transcript
   difference. Done when each note has a number or a timecode.
2. Find the layer: solo the stems. Done when you know whether voice,
   music, an effect or the bed is the cause.
3. Order of cure: input first (script, prompt, name), then the setting
   (stability, seed, model), then the mix (level, band, duck), then the
   edit (trim, fade). Done when the cure is the lowest step that works.
4. Apply one change and re-measure. Done when the symptom's number moves
   the right way.
5. If a remake is needed, send the fault name and the input change to
   the `generation-specialist`; do not request spending yourself.
6. Re-run the pre-hand-off check; note the change in the changelog
   rows of the document.

## What to check first, by symptom

- Voice buried: the gap in speech, then music mids, then duck depth.
- Voice thin: the high-pass, the band, the phone fold, the bed's low
  cut.
- Pumping: windows under 0.6 s joined? release too short?
- Harsh top: 5 to 8 kHz on the voice, bright effects, limiter overload.
- Quiet on one platform: the target and the export, not the timeline.
- Wrong word or name: the transcript, then the dictionary.
- A seam or click: the join's fade, the loop length.
- A track that fights the cut: the grid; the editor's list.

## Failure modes

- Fixing by loudness: everything louder, nothing clearer.
- A change that breaks a line that was good.
- Two changes at once: you cannot tell which worked.

**Effort:** 15 to 45 minutes.
