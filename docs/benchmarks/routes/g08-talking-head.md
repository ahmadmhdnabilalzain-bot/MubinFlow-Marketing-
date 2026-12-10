# G08. Talking head with lip-sync (English first)

Dated 2026-12-10. Free reads only; nothing was generated.
The speaker is an invented AI character, never a real person.

## Route

- Tool and model: voice by ElevenLabs speech (Eleven v4); picture
  by the character sheet (G04); two ways to move the mouth:
  1. Seedance 2.5 with `audio_references` (speech in, video out), or
     MAGI-2 or Grok Video 1.5, which also take audio references.
  2. A silent or loosely animated clip passed to Sync Lipsync 3
     (`sync_so` in the catalogue; inputs `input_video`,
     `input_audio`; face chosen by active-speaker detection).
- Settings: 8 s clips, 720p, 9:16; about 40 words per clip; speaker
  facing the camera, mouth visible, no hand near the face.
- Inputs from the client: the script, tone, and an approved
  character. No real person's voice or face without written consent.
- Steps:
  1. Make the audio first and the character still.
  2. Try route 1; the reviewer scores mouth against audio.
  3. If it fails, make the clip without speech and run route 2.
  4. A chain of clips: each from the sheet, cut on a gesture.
  5. Gemini transcribes the finished clip and compares it to the
     script (LEDGER 4cx method for voice).

## Evidence

- Catalogue read: `sync_so` and audio-reference models exist
  (Higgsfield model list, 2026-12-10).
- Sync prices per second of lip-synced output, by model:
  https://sync.so/docs/models/lipsync and
  https://sync.so/docs/product/billing
- Our pack says speech to camera fails most at first attempt, which
  is why a separate lip-sync step is in the route.
- No dated public sample at client quality was reviewed here.

## Verdict: Route with a limit

A route exists with two fallbacks. The limit: teeth and lip
artefacts and drift over chains are unproven, and a clip that fails
twice is cut away to a voice-over. Confirm at the gate (PT08).

## Cost per piece (2026-12-10)

- Voice: USD 0.08 per 1,000 characters; 40 words is under USD 0.03.
- Route 1: 56 credits, USD 2.74 per 8 s clip.
- Route 2 adds Sync at USD 0.107 to 0.133 a second (sync-3, quoted
  on their docs): USD 0.86 to 1.06 for 8 s. Two attempts each: about
  USD 6 to 8 a finished clip.
