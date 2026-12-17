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

### Q3
Why does extending a film need a character named again?

Expected answer: extension uses only the last 10 seconds as context;
a character seen earlier must be named or passed as a reference
image.
File: `omni-edit-extend.md`

### Q4 (select)
A 45-second spot and a 6-second loop needing a colour change: routes?

Expected answer: 45 s: separate 10 to 15 s films with shared
references, joined in the edit (one thread cannot pass 30 s). Loop:
one edit turn with "keep everything else the same".
File: `omni-edit-extend.md`

### Q5
How are negatives expressed in an Omni prompt?

Expected answer: as plain sentences ("No dialogue. No text."); there is
no negative-prompt field, no system instruction, no temperature.
File: `omni-prompting.md`

### Q6 (select)
Natural timing or timecode lines?

Expected answer: natural for one or two beats; timecode for three or
more or a storyboard approved by seconds.
File: `omni-prompting.md`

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

### Q9 (expert)
A client in the UK asks to restyle their own uploaded footage. Answer?

Expected answer: editing or extending uploaded videos is not
available in the EEA, Switzerland or the UK; model-made films can be
edited. Use another route.
File: `omni-edit-extend.md`

### Q10 (expert)
A film made with `store=false` needs a change. Options?

Expected answer: no `previous_interaction_id` thread exists; set
`store=true` on the first call of any film that may be revised, or
regenerate.
File: `omni-edit-extend.md`

### Q11 (expert)
A hand fault repeats across three seeds. Next step?

Expected answer: change the prompt or reference, not the seed; stop
after two named-cause takes and report.
File: `omni-faults.md`

### Q12 (expert)
Duration `5s` in `response_format` and "a 12-second shot" in the
prompt: result?

Expected answer: the set duration overrides the prompt: 5 seconds.
File: `omni-prompting.md`

### Q13 (expert)
May Arabic speech be sent to Gemini Transcribe 1?

Expected answer: No: Gemini never touches Arabic (4mn); Scribe
transcribes it, and the Gemini cross-check reports "no transcriber for
Arabic".
File: `audio-models.md`
