# Finishing tools from the maker: Sync (lip-sync) (KT4)

Read on 2026-12-11 from the maker's own docs, `sync.so/docs`
(introduction, lipsync models, sync-3, create generation, billing,
quickstart, dubbing). No sign-up, no key, no paid call. A fact the
pages do not state is "not found". The full list of options inside
`options` and `dubParams.targetLang` sits behind collapsed parts of the
reference page and was not read; the rows below say so.

## What it does

- Takes a video (or, on sync-3 only, one still face) plus audio or
  text, and returns a video whose mouth follows the audio. Inputs by
  public URL, by asset id from an upload, or as files in the request.
- Models in the API enum: `sync-3`, `lipsync-2`, `lipsync-2-pro`,
  `lipsync-1.9.0-beta` (old, fast, generic mouths) and `react-1`
  (expressive, short clips). `GET` List Models shows which your key may
  use; availability varies by account. `sync-3` is the default for
  organisations made on or after 6 April 2026.

## The models, side by side

- lipsync-2: face at 512 x 512, keeps the speaker's own style, works in
  independent 2-second chunks; USD 0.04 to 0.05 a second at 25 fps.
- lipsync-2-pro: same chunks, diffusion super-resolution for beards,
  teeth and fine detail, faces up to about 350 x 350 px; 1.5 to 2 times
  slower; USD 0.067 to 0.083 a second.
- sync-3: whole shot at once, 4K native face, automatic obstruction
  handling (hands, microphones, scarves), profiles and over-the-
  shoulder angles, closed lips can be opened to speak; 95 or more
  languages; USD 0.107 to 0.133 a second.
- lipsync-1.9.0-beta: USD 0.02 to 0.025 a second.
- The range in each price is the plan: the lower figure is the larger
  plan. Our `lipsync-models.ts` holds USD 0.12 for sync-3, the middle
  of the range; keep it as an estimate and check the estimate call.

## Request, `POST https://api.sync.so/v2/generate`

- Header `x-api-key`. Optional `Idempotency-Key` (1 to 128 characters
  of letters, digits and `. _ ~ -`): a retry with the same key and
  payload returns the first job; kept 7 days; a retry after FAILED or
  REJECTED starts a new job. This is the safe-retry tool.
  REJECTED starts a new job.
- `input` (required, at most 102): one video or image plus one audio
  or text input; each by `url` or `assetId`. Image is sync-3 only (JPEG,
  PNG, WebP). Text input means built-in speech (a voice and `script`).
- `model` (required): the enum above.
- `options` (15 fields, only some read): `temperature` 0 to 1, default
  0.5 (lipsync-2 and -pro only); `occlusion_detection_enabled` (same;
  slower); `reasoning_enabled` (pro only; `true` on sync-3 returns HTTP
  400); `active_speaker_detection`; `sync_mode` with `cut_off` (trim
  excess audio) and `bounce` (loop the video to the audio); the other
  values and fields: not read. Leave `temperature`, occlusion and
  reasoning out of sync-3 requests.
- Speaker choice: `auto_detect`, or `coordinates` with `frame_number`.
  A still image with several faces needs `coordinates` at frame 0.
- `segments` (at most 100): time ranges, each pointing at an audio
  input by `refId`, with `lipsync` true or false per segment.
  `outputAudio` replaces the sound of the whole result.
- `dubParams`: dubbing in one job. Send one video only; adding audio or
  text is `422 generation_input_dub_audio_conflict`. `targetLang`
  (required, for example `es`, `fr`, `ja`, `es-MX`, `pt-BR`), `sourceLang`
  (default `auto`), `providerName` (only `elevenlabs`), `cloningStrength`
  1 to 10, `startTime`, `endTime`. Whether `ar` is in the list: not
  found. For a language not in the list, make the audio yourself
  (ElevenLabs) and send it as a plain audio input; the lipsync
  models "match clear audio in any language".
- Others: `dialogueEdit`, `outputFileName` (letters, digits, `_`, `-`,
  up to 255), `projectId`, `webhookUrl` (signed with a `Sync-Signature`
  header).
- Reply: `id`, status `PENDING` at first. Final states: `COMPLETED`,
  `NO_OP` (nothing was lip-synced; the output is the input), `FAILED`,
  `REJECTED`. Fields `outputUrl`, `outputDuration`, `errorCode`
  (catalogue free at `GET /v2/errors`), `dubAudioUrl`, `dubAudioAssetId`,
  `synthesizedAudioUrl`. Errors seen: 400, 401, 402, 403, 409, 410, 422,
  429, 500, 503, 504.

## Limits

- Video length by plan: 1 minute on Hobbyist up to 30 minutes on
  Scale and above. Free account: 3 video jobs a month, 15 s each, any
  free-eligible model, sync-3 included. Free audio: 10 a month, 3 of
  them dubs, 15 s each.
- Batch: up to 500 queued jobs, approved Scale-plus organisations.
- Long videos on lipsync-2 and -pro split into 30 to 40 second parts;
  many scene cuts or faceless scenes can time out. Cut the film at
  scene changes first.
- lipsync-2 and -pro need real speaking motion in the input; still
  frames get no lip sync. Prompt for "person is speaking naturally" when
  making the source film. sync-3 can open silent lips, with generic
  results.
- Animals and non-human faces are not supported. Several faces in one
  frame, tiny faces, profiles and hidden mouths are the listed causes
  of poor results. For a song, send the vocal track alone.
- Hobbyist output carries a watermark; Creator and above do not.

## Money

- Per output frame times the model's rate, so the per-second figures
  hold at 25 fps only. With `cut_off`, the shorter of video and audio
  is billed. FAILED jobs are not charged.
- Built-in speech: USD 0.0032 to 0.004 a second of audio. Dubbing:
  USD 0.08 to 0.10 a second of audio, rounded up per job, charged
  apart from the lip sync; if your own ElevenLabs key is connected,
  ElevenLabs bills the dubbing audio.
- Estimate before the call: an Estimate Cost endpoint takes `duration`
  and `fps` and returns a price without touching media (omitted `fps`
  counts 30 on usage billing). `Get Generation Costs` reads the cost of
  a finished job. Use the estimate as our price check.
- Plan fees and credit plans (Hobby, Starter, Pro, Team; credits are
  worth USD 0.01 each): the monthly fees were not read.

## For our system (UT3)

- Refuse before the call when: the input has no moving mouth for
  lipsync-2 or -pro; more than one face with no speaker choice; more
  than the plan's length; the language is outside the dub list.
- Arabic: sync-3 lists 95 or more languages and our file holds Arabic
  as listed, but no page read shows an Arabic sample. Treat Gulf
  speech as untested and judge mouth, teeth and timing on a real clip.
