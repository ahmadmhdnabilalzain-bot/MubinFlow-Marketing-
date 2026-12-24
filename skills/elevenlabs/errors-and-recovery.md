# Errors and recovery

Verified: 2026-12-10

Every error body holds a `detail` object with `type`, `code`, `message`,
`request_id` and `param`; `status` is legacy, use `code` [S9]. A 422
from a reference page is a validation error whose `loc` names the field
[S2]. Keep the `request_id` with every failed job; support asks for it
[S9].

## Types and what to do

- 400 `validation_error`, `invalid_request`: fix the named `param`; do
  not retry unchanged.
- 401 `authentication_error`: `invalid_api_key`, `missing_api_key`,
  `invalid_authorization_header`: stop; the key is the owner's matter, not
  the agent's.
- 402 `payment_required`: `insufficient_credits`: stop and report; do not
  retry.
- 403 `authorization_error`: `voice_access_denied`, `model_access_denied`,
  `feature_not_available`, `subscription_required`: the plan does not
  cover the request; report the plan need.
- 404 `not_found`: `voice_not_found`, `model_not_found`,
  `pronunciation_dictionary_not_found`, `song_not_found`: check the id;
  a voice that exists in the app may be absent in the API workspace.
- 409 `conflict`: `concurrent_modification` retry with the latest version.
- 429 `rate_limit_error`: `rate_limit_exceeded` back off with growing
  delays (for example 2, 4, 8, 16 seconds [judgment]);
  `concurrent_limit_exceeded` wait for running requests to finish;
  `system_busy` wait and retry [S9].
- 429 `daily_generation_limit_reached`: a rolling 24-hour cap on image,
  video and other creative content; Go, Starter and Creator plans allow
  1,000 generations per window; Pro, Scale and Enterprise are
  unlimited [S9]. Its wording names image, video and other creative
  content; whether audio counts is not stated. Report it if met.
- 500 `internal_error`, 503 `service_unavailable`, `maintenance`: retry
  once after 30 seconds [judgment]; if it repeats, report and stop.

## Codes worth knowing for audio

- `text_too_long`, `text_too_short`, `empty_text`, `invalid_text`:
  split, pad or clean the text [S9].
- `invalid_voice_settings`, `invalid_voice_id`: fix the field [S9].
- `unsupported_model`: the model cannot do this operation (for example a
  speech-to-text model in a speech call) [S9].
- `invalid_output_format`: not in the allowed list; plan limits also
  apply (192 kbps mp3 and 44.1 kHz pcm or wav need higher plans) [S2][S9].
- `invalid_audio`, `invalid_audio_format`, `audio_too_long`,
  `audio_too_short`, `invalid_file_type`: input audio for isolation,
  changer or transcription is bad; re-export the file [S9].
- `request_too_large`: body over the size limit; split [S9].
- `already_processing`, `already_running`: the same job is in flight;
  poll, do not resubmit [S9].

## Success that is a failure

A 200 can still be useless. Check, before accepting a file [judgment]:

1. Duration against the text: about 1,000 characters a minute on speech
   [S1]; under half or over double means a cut-off or a stall.
2. Silence: more than 1.5 seconds of silence inside a sentence.
3. Language: transcribe a sample and compare words; a wrong-language
   read happens when `language_code` was ignored.
4. Clipping and level: peak at or above -0.1 dBFS.
5. Spoken tags or stage directions in the transcript.
6. Empty body or non-audio content type: the adapter refuses these and
   reports a charge where one may have been made.

## When the network drops

If a call went out and no answer came, money may have been taken. Do not
retry blindly: read usage first (the platform's history shows what was
generated), then decide. The adapter reports this case as a charge of
unknown size (see [adapter-and-gaps.md](adapter-and-gaps.md)).

## Escalation

Record in the job's report for whoever releases it: endpoint, model,
voice id, characters or seconds, `code`, `param`, `request_id` and the
time. Never include the key.

## Choosing

Read 2026-12-14 [S17401]: every response carries `detail` with `type`,
`code`, `message`, `request_id` and `param`; `status` is legacy.

- 400 or 404: change the request, never retry it unchanged; the
  `param` names the field [S17401].
- 429 `rate_limit_exceeded`: back off and retry; 429
  `concurrent_limit_exceeded`: wait for running jobs, do not add
  delay-and-resend loops [S17401].
- 402 or 403: stop and report the plan need; no retry fixes a plan.
- 500: retry once, then report with the `request_id` so the vendor can
  trace it [S17401].
- Not suited: retrying a 200 that sounds wrong; that is a judging
  matter, see [judging output](judging-output.md).
