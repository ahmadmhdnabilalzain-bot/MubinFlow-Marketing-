# Video makers: Google (Veo 3.1, Omni) and xAI (Grok Imagine)

Verified: 2026-12-11. Sources: `docs/benchmarks/makers/video-google.md`
(Google's Gemini API, AI Studio and Cloud pages, read 2026-12-11) and
`video-grok.md` (xAI developer docs, cached 2026-12-09 and 12-10).
Nothing generated. Back to [overview](makers-video.md).

## Veo 3.1: where it can still be called

- Gemini API: Veo 3.1 preview models were shut down on 22 October
  2026. Google tells developers to move to Gemini Omni Flash or to
  the enterprise platform.
- Google Cloud: `veo-3.1-generate-001` and `veo-3.1-fast-generate-001`
  are GA, retirement "May 4, 2027 or later". Lite is a preview. A
  direct route needs a Cloud project in `us-central1`, not the Gemini
  key. Not built.
- Limits (Cloud page, updated 2026-12-09): 4, 6 or 8 s; reference
  images only at 8 s; ratios 9:16 and 16:9 only; 24 fps. Output 720p,
  1080p, and 4K on the full model only. Prompt language listed:
  English. Quota 50 requests a minute per base model.
- Prices per "count" (unit unconfirmed; read as a second only once a
  bill proves it): Veo 3.1 with audio 0.40 at 720p and 1080p, 0.60 at
  4K; Fast 0.10, 0.12, 0.30; Lite 0.05 at 720p, 0.08 at 1080p.
  Silent: 0.20, 0.20, 0.40; 0.08, 0.10, 0.25; Lite 0.03 at 720p.
- Higgsfield's "basic, high, ultra" are its labels, not Google's.

Use it for: a client who already runs on Google Cloud and wants Veo.
Avoid it for: any plan that assumes the Gemini key reaches Veo.

## Gemini Omni Flash (`gemini-omni-1.2-flash`)

Called through the Interactions API. Omni 1.1 is deprecated and routed
to 1.2 at 1.2 rates.

- `aspect_ratio` 9:16 or 16:9; `resolution` 360p, 720p (default),
  1080p and 4k (both upscaled); `duration` 3 to 15 whole seconds,
  default 10. A set duration beats a length written in the prompt.
- Modes: text, image, first and last frame (3 to 10 s only), subject
  reference (6 images; 3 per character, 2 characters), edit (clip up
  to 15 s), extend (adds 3 to 10 s, 30 s total).
- Reference videos: an 11 to 15 s clip takes 1; 3 to 10 s clips take
  up to 3. Their audio is ignored. New clips only.
- Not supported: audio inputs, voice editing, negative-prompt field
  (write "do not ..." in the prompt), YouTube sources.
- Editing or extending an uploaded video is limited by region on the
  maker's page; the UAE is not named there [unverified for the UAE].
  Every clip carries SynthID.
- English fully evaluated; other languages "not evaluated".
- Price: 12.00 USD per million output tokens. Per second about 0.023
  at 360p, 0.07 at 720p, 0.104 at 1080p, 0.209 at 4K. A 10 s 720p
  clip is about 0.70. No free tier.

Behaviours the page states:

- Left alone, Omni writes several shots with its own story. Ask for
  "single continuous shot, no scene cuts" when one scene is wanted.
- Audio is made by default; say "no dialogue" to cut it.
- Edit prompts: keep them short and add "keep everything else the
  same"; long ones change things unasked.
- Timed prompts in plain words ("0-5 s ... 5-10 s ...") work.

Use it for: 3 to 15 s clips at 16:9 or 9:16 with up to six pictures.
Avoid it for: Arabic speech or text, voice work, 21:9.

## Grok Imagine video (xAI)

| Model | Does | USD a second |
|---|---|---|
| `grok-imagine-video-1.5` | text, image, reference, pinned frames | 0.08 |
| `grok-imagine-video-1.5-lite` | text, image only | 0.02 |
| `grok-imagine-video` | text, image, edit, extend; 720p max | 0.050 |

- Duration 1 to 15 s. 1.5 renders 1080p natively for text and image
  input; Lite reaches 1080p by upscaling; reference mode stops at 720p.
- Nine ratios from 1:1 to 21:9 and 5:2; image input follows the
  picture and ignores the ratio field.
- 1.5: up to 14 reference images, up to 3 preset voices as
  `reference_audios` (own-audio voices only for trusted partners), up
  to 4 `keyframes`, first and last frame. The same image as first and
  last frame makes a loop.
- Edit (source up to 8.7 s) and extend (adds 2 to 10 s) exist on the
  older model only.
- Text to video draws a first still from the prompt, then animates it.
  Describe the first frame as a still, then the motion. Audio and
  lip-sync are on by default.

Use it for: loops, preset-voice speech (not Lite, 4db).
Avoid it for: edit or extend on 1.5, Arabic (not found stated).

## Length ceilings side by side (read 2026-12-11)

Kling 4.0 and Seedance 2.5 stop at 30 s; Seedance 2.0 Omni and Gemini
Omni Flash at 15 s; Grok 1.5 at 15 s; Veo 3.1 at 8 s; Happy Wan at
45 s. Veo 3.1 is gone from the Gemini API. A longer film is shots cut
in the edit, not one longer request.

## What to refuse

- Veo 3.1 on the Gemini key; native 4K from Veo Fast or Lite.
- Own-voice cloning on Grok without the partner route.
- Reading a Veo "count" as seconds before a bill says so.
- Any Arabic quality claim: not found for either maker.

## Choosing

- Gemini Omni Flash: the Gemini API route, 3 to 15 s, modes for
  reference, edit and extend; not 4K native (upscaled).
- Veo 3.1 on Google Cloud: only for a client already on Google Cloud
  with a `us-central1` project; 4, 6 or 8 s, English prompts.
- Grok Imagine: preset voices and pinned frames; reference mode stops
  at 720p.
Near alternative: Veo through the Gemini key; closed since 22 October
2026, so never in a plan.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
