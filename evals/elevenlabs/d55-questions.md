# D55 questions: elevenlabs

Files raised 2026-12-14. (select) marks selection questions; the
second item of each file is a selection or expert question.

### Q1
What does Dubbing v1 cost a minute and how many languages does it cover, against
v2?

Expected answer: USD 0.33 and 29 languages; v2 is USD 2.20 and 92 languages.
File: `pricing-and-quotas.md`

### Q2
(select) A client wants a rough guide track in 20 languages for an internal
review. Which dubbing?

Expected answer: v1 at USD 0.33 a minute; v2 only when voice and emotion must
  carry across.
File: `pricing-and-quotas.md`

### Q3
Why is the v4 Turbo price a trap for a final render?

Expected answer: It is half the v4 price, but the adapter refuses it; the
  line is made on v4.
File: `pricing-and-quotas.md`

### Q4
Which error field names the request parameter that failed?

Expected answer: `param`; `status` is a legacy field.
File: `errors-and-recovery.md`

### Q5
(select) A 429 with concurrent_limit_exceeded: back off with delays or wait?

Expected answer: Wait for running requests to finish; backoff is for
  rate_limit_exceeded.
File: `errors-and-recovery.md`

### Q6
What do you send the vendor after a repeated 500?

Expected answer: The `request_id` from the error detail.
File: `errors-and-recovery.md`

### Q7
Why run both layers on a voice-over?

Expected answer: Measuring and reading back catch different faults; one layer
  passes bad takes.
File: `judging-output.md`

### Q8
(select) A music bed: which layers?

Expected answer: Layer 1 plus the listening tool; a read-back has nothing to
  read, and no step waits for a person's ear.
File: `judging-output.md`

### Q9
A line fails twice for the same cause: what changes?

Expected answer: The script or the voice, not the settings.
File: `judging-output.md`

### Q10
What are the composition plan limits?

Expected answer: Up to 30 chunks, each 3 to 120 seconds, total 3 seconds to 10
  minutes.
File: `music-api.md`

### Q11
(select) A 15-second reel bed: plan or prompt?

Expected answer: A text prompt with `music_length_ms` set; a plan adds nothing.
File: `music-api.md`

### Q12
The price page says 5 minutes and the plan guide 10: what do you do?

Expected answer: Treat 5 as the safe limit and test above it.
File: `music-api.md`

### Q13
Which five questions does a music prompt answer?

Expected answer: Genre, mood, instrumentation, tempo and production era.
File: `music-craft.md`

### Q14
(select) A drum loop that keeps turning melodic: fix?

Expected answer: State bars, BPM, key and ban what is unwanted: 'no melody, just
  drums'.
File: `music-craft.md`

### Q15
How is an arrangement that changes over time briefed?

Expected answer: Narrate in order with 'start with just ... then bring in'; mark
  silences.
File: `music-craft.md`

### Q16
Why does a Flash model misread '$1,000,000'?

Expected answer: It is a small model that does not generalise number reading; it
  says 'one thousand thousand'.
File: `normalisation-and-pronunciation.md`

### Q17
(select) A brand name misread: alias or phoneme?

Expected answer: An alias with word_boundaries true; a phoneme only when
  spelling cannot carry the sound.
File: `normalisation-and-pronunciation.md`

### Q18
How do you keep a dictionary repeatable?

Expected answer: Pin the `version_id` in the speech call.
File: `normalisation-and-pronunciation.md`

### Q19
Where does the accent of a v4 Arabic read come from?

Expected answer: From the voice's own sample, not from a setting.
File: `arabic-and-gulf.md`

### Q20
(select) A bank's Arabic line: register and review?

Expected answer: MSA, an Arabic-sample voice, and the attested-usage check
  before release.
File: `arabic-and-gulf.md`

### Q21
Does the vendor give an Arabic accuracy figure?

Expected answer: No; Gulf quality must be measured by the agency.
File: `arabic-and-gulf.md`

### Q22
Why set `apply_text_normalization` off for Arabic?

Expected answer: `auto` can misread Arabic and mixed copy; normalise in the
  script.
File: `studio-and-agents.md`

### Q23
(select) A 10-second reel line: Studio project or one call?

Expected answer: One speech call; a project adds state and cost.
File: `studio-and-agents.md`

### Q24
Which flag is alpha and never used in a client run?

Expected answer: `auto_assign_voices`.
File: `studio-and-agents.md`

### Q25
A recording with music under it needs a new voice: order?

Expected answer: Isolate first, then change or dub.
File: `voice-job-router.md`

### Q26
(select) Captions only: dubbing or transcription?

Expected answer: Transcription at USD 0.20 an hour; dubbing is USD 2.20 a minute
  a language.
File: `voice-job-router.md`

### Q27
Why not use Flash for long Arabic copy?

Expected answer: Half the price but weaker reading of numbers.
File: `voice-job-router.md`

### Q28
Why is an instant clone from four minutes of audio risky?

Expected answer: More than three minutes gives little and can hurt stability.
File: `voices.md`

### Q29
A voice works in the app but not the API: what error?

Expected answer: 404 voice_not_found; the API workspace may lack it.
File: `voices.md`

### Q30
(select) Free plan, Library voice, API job: allowed?

Expected answer: No; Library voices cannot be used through the API on Free.
File: `voices.md`

### Q31
Why must music and sound recipes set a length?

Expected answer: Unset, the model picks it and the bill follows.
File: `recipes.md`

### Q32
(select) A phone prompt: what must match before rendering?

Expected answer: The telephone system's sample rate and format.
File: `recipes.md`

### Q33
A voice change on a weak recording: result?

Expected answer: The source's timing and faults carry over.
File: `recipes.md`

### Q34
May an example's settings be copied to another voice?

Expected answer: No; run a fresh read-back check.
File: `worked-examples.md`

### Q35
Are the examples' figures prices?

Expected answer: No; prices are in pricing-and-quotas and change.
File: `worked-examples.md`

### Q36
(select) Skip the dictionary because the example read the brand once?

Expected answer: No; one good read proves nothing.
File: `worked-examples.md`

### Q37
Can the adapter list or create voices?

Expected answer: No; it takes a voice id only.
File: `adapter-and-gaps.md`

### Q38
(select) A client needs a feature the adapter lacks: workaround or change
request?

Expected answer: A change request, not a one-off workaround.
File: `adapter-and-gaps.md`

### Q39
Who decides what the service allows: code or vendor page?

Expected answer: The vendor's own page.
File: `adapter-and-gaps.md`
