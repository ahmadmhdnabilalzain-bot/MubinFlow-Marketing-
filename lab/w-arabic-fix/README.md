# w-arabic-fix: live run, 2026-12-18

- `run.mjs`: makes a 10-second Arabic sample with ElevenLabs
  text-to-speech (our own sentence, not rival media), lays it under a
  plain picture as a film, then runs the real `voiceOf`
  (tools/lib/motion-voice.mjs: fal Scribe v2).
- `transcript.json`: text and times only. Language `ara`, probability
  0.98, every word of the sentence heard (word overlap 1.0).
- `record.mjs`: the one more call that recorded the raw answer into
  tools/fixtures/fal-scribe-v2-arabic.json for the tests.
- `cost.json`: every paid call of the job, with its cost.
- `plant.py` and `proofs/`: 14 planted faults, each failing its test,
  then the restored run passing.
- None of the 18 stored motion notes names an Arabic voice-over, so no
  reference film was used (the references repository was cloned and
  checked; the sample above is the Arabic speech).
- The first fal call of the day was refused 403 "Exhausted balance"
  (nothing charged); later the same day it worked and the run was
  repeated.
