# D27 questions: gemini

Files deepened on 2026-12-14. Q7 to Q13 are expert; (select) marks
selection questions.

### Q1
Which transcription mode allows word times, and which cannot be
combined with them?

Expected answer: `verbatim` (default) allows `timestamp_granularities`
and `diarization_mode`; `smart` cannot be combined with either.
File: `audio-models.md`

### Q2 (select)
A reel caption job and a recorded client meeting for notes: which
mode each?

Expected answer: reel: verbatim with word times. Meeting: smart, with
the participants' consent to record.
File: `audio-models.md`

### Q7 (expert)
Diarisation on a 40-minute panel fails. Why and what now?

Expected answer: diarisation supports up to 15 minutes. Split into
15-minute pieces, or take a single pass for text and word times
without speakers.
File: `audio-models.md`

### Q8 (expert)
Word `start_index` and `end_index` cut Arabic text mid-letter. Cause?

Expected answer: they are UTF-8 byte offsets, not character offsets;
slice the UTF-8 encoded bytes.
File: `audio-models.md`

### Q13 (expert)
May Arabic speech be sent to Gemini Transcribe 1?

Expected answer: No: Gemini never touches Arabic (4mn); Scribe
transcribes it, and the Gemini cross-check reports "no transcriber for
Arabic".
File: `audio-models.md`
