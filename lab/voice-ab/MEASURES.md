# Voice A/B measures

Verified: 2026-12-16. These figures would measure clarity only (does a
machine hear the script back, is the level safe). They say nothing of
accent, warmth or fit. The owner's ears decide.

## Result: no sample was made

| step | outcome |
|---|---|
| Licence of the Flash weights | passes (see the shortlist) |
| Flash on CPU, from the official source | backbone ready, codec blocked |
| ElevenLabs speech, shortlist voices | blocked: free plan |
| ElevenLabs speech to text (Scribe) | blocked: key lacks permission |

1. **Codec blocked.** The official example needs `neuphonic/neucodec`
   to encode the reference clip and decode speech. Its Hugging Face
   repository is gated: the download answers 401 until a signed-in
   account accepts its terms. No account token is held here, and an
   unofficial mirror was not used. [S40302]
2. **ElevenLabs free plan.** A speech call to a library voice answered
   402 `paid_plan_required`: "Free users cannot use library voices via
   the API". Hamad and Dana are library voices. A premade voice was not
   substituted: it is not on the shortlist.
3. **Scribe not permitted.** The key answers 401 `missing_permissions`
   for `speech_to_text` (and `user_read`). The models list works.
4. **Reference voices.** Both shipped Audar demo clips (12.2 s and
   13.1 s) were read back by Gemini (`gemini-transcribe-1`, through the
   owner's relay). The words are not Gulf: one speaks of a German
   neighbour and "بصلصل", the other of falafel in Egypt. A clone takes
   its accent from the reference, so these voices would test Audar's
   Arabic, not its Emirati. Unheard: judgment from words only.
   [judgment]

## What it takes to finish (all owner or lead calls)

- A plan that lets the key use library voices (spends money).
- A key with `speech_to_text`, or a decision to use Gemini as the
  reader instead.
- A Hugging Face account that has accepted the neucodec terms (free),
  with its token given to the run.
- A consented Emirati reference clip of 5 to 15 seconds with its text.
  Cloning an ElevenLabs voice into Audar is not allowed: the voice
  owner's terms and Audar's consent rule both stand in the way.

## Table (to fill)

| file | word error rate | loudness LUFS | true peak dBTP | clipped | seconds |
|---|---|---|---|---|---|
| (none yet) | | | | | |

Word error rate: Scribe text against the script, after removing
marks and the alef and ta marbuta spelling variants. Loudness and peak:
ffmpeg `loudnorm` and `ebur128` on each file. Clipped: any sample at
full scale.
