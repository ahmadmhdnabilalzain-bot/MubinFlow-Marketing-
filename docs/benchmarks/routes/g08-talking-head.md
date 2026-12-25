# G08. Talking head with lip-sync (English first)

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used.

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

## Viewed samples

Viewed 2026-12-10 through the Gemini relay (flash model, low resolution); the
viewer did not show upload dates.

- Link:
  https://www.youtube.com/watch?v=S6wUBByjbUs
  What it shows: 3 min 25 s French compilation of AI dialogue and lip-sync
  clips.
  Meets the bar: No. Lip-sync drift, mouth stretching and facial morphing in
  several scenes. Scored 4 of 10.
- Link:
  https://www.youtube.com/watch?v=EvjY-9pmNZE
  What it shows: 9 min Flashboards tutorial on Seedance 2 lip-sync.
  Meets the bar: No. Finger warping and melting, mouth clipping and drifting
  teeth in the singing scene. Scored 3 of 5.

## Verdict: No route yet

What would close it, or the limit: A viewed lip-sync clip on an AI face with
clean teeth and hands, from Seedance or a separate Sync step. Sync's own pages
show no AI-character example.

## Cost per piece (2026-12-10)

- Voice: USD 0.08 per 1,000 characters; 40 words is under USD 0.03.
- Route 1: 56 credits, USD 2.74 per 8 s clip.
- Route 2 adds Sync at USD 0.107 to 0.133 a second (sync-3, quoted
  on their docs): USD 0.86 to 1.06 for 8 s. Two attempts each: about
  USD 6 to 8 a finished clip.

## Built in code (2026-12-10, BG3)

`packages/media-gen/src/lipsync-*.ts`, tested without a paid call:
candidates with their clip limits (`lipsync-models.ts`), a planner that
refuses a clip over the limit and plans longer speech as face shots and
cut-aways (`lipsync-plan.ts`), and the accept checks, transcript diff,
lost figures and mouth scores (`lipsync-check.ts`). Playbook:
`skills/generation-specialist/playbooks/talking-head-lip-sync.md`.
No model is ranked: ranking needs the paid proof below.

## Proof still needed

- Test: one English line of 40 words, one invented front-facing character,
  Seedance 2.5 with the audio against a silent clip through Sync Lipsync
  3, 8 s, 720p, 9:16, two attempts each.
- Cost (2026-12-10 quotes): voice under USD 0.03; Seedance route USD 2.74
  an 8 s clip; Sync USD 0.86 to 1.06 an 8 s clip; about USD 6 to 8 for
  the finished clip. Run `estimate_video_cost` first.
- Pass: transcript equal, mouth, teeth and hands each 4 of 5 or more.
