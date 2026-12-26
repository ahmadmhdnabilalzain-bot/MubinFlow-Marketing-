# D27 questions: elevenlabs, part 2

Files deepened on 2026-12-14. Q6 to Q12 are expert; (select) marks
selection questions.

### Q1
What does dubbing creation charge before any output exists?

Expected answer: at least one language is prepaid at creation; each
extra language is billed separately; failed v2 jobs are not charged.
File: `dubbing.md`

### Q2 (select)
A voice-over made here must also exist in Arabic and English: dub or
re-generate?

Expected answer: re-generate from two scripts; dubbing adds cost and
loses script control.
File: `dubbing.md`

### Q3
Which loop parameter makes a sound effect repeat smoothly, and what is
the maximum length?

Expected answer: `loop: true`; 0.5 to 30 seconds; longer beds are
looped in the edit.
File: `sound-effects.md`

### Q4 (select)
Captions for a spot made here versus client footage with a script:
which route each?

Expected answer: the `with-timestamps` speech route returns alignment
with the audio; client footage with a script uses forced alignment.
File: `speech-request.md`

### Q5 (select)
Noisy testimonial, voice right; a staff voice-over to be in the brand
voice: which tool each?

Expected answer: isolation; voice changer with a consented target.
File: `voice-job-router.md`

### Q6 (expert)
Surcharges on Scribe: which options and by how much?

Expected answer: `keyterms` 20 per cent (20-second minimum above 100
terms), `transcript_edit` 30 per cent, `detect_speaker_roles` 10 per
cent; multi-channel bills each channel at full duration.
File: `transcription-and-alignment.md`

### Q7 (expert)
Does ElevenLabs' marking meet the agency's disclosure duty?

Expected answer: no; it may mark output but promises no watermark, and
the marking does not meet your own duty; compliance pack decides.
File: `terms-and-rights.md`

### Q8 (expert)
Generated music for a paid online ad: which plan and check?
Expected answer: Scale or above, within Exhibit A; check the rights row
before making it, since remaking is a paid cost.
File: `terms-and-rights.md`

### Q9 (expert)
Which tags must a UAE brand keep out and why?

Expected answer: caricature accent tags, rude-noise tags and
`[gunshot]`: tone, not capability; the page warns experimental tags
vary by voice.
File: `prompting-and-audio-tags.md`

### Q10 (expert)
The adapter file said no voice settings or dictionaries. Is that true
now?

Expected answer: no; the code now holds voice settings, pronunciation
dictionaries, long-text stitching with joining, formats by plan,
isolation, the changer, dubbing and Scribe; dialogue, design, effects
and timed speech are still missing.
File: `adapter-and-gaps.md`

### Q11 (expert)
The changer refuses an upload with `copyrighted_material_detected`.
Why and what now?

Expected answer: the upload is checked for copyrighted music; remove
the music or use clean stems; do not retry the same file.
File: `audio-isolation-and-effects.md`

### Q12 (expert)
Pace is rushed on a cloned voice. Order of fixes?

Expected answer: the sample the voice was made from; punctuation;
break tags (on models that take them); `speed` 0.7 to 1.2.
File: `voice-settings.md`
