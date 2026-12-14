# Platform map

Verified: 2026-12-10. Pages: [S2][S3][S8][S9].

## How to pick a model

- Film from words, stills or the client's footage: `gemini-omni-1.2-flash`
  (Omni 1.2 Flash). It is the only Omni model to use; `-1.1-` has routed
  to it since 3 December 2026 and bills at 1.2 rates [S1][S8].
- A model that watches and hears a finished film: a Gemini 4 model.
  Hydrogen is the cheap default, Carbon the strongest, Neon between
  [S2][S3]. Choose by test on the client's own films, not by name
  [judgment]; the product's viewer reads the model as a setting.
- A still, a reference frame, a transparent cut-out: Nano Banana 3 or 2.1
  (`nano-banana.md`).
- Speech, transcription, music: `audio-models.md`; ElevenLabs is the
  product's voice route, Gemini audio is a second source.

## Gemini 4 family (all on the Interactions API [S6])

- `gemini-4-carbon`: strongest reasoning; 1,048,576-token context window
  (input and output together); max output 65,536, up to 1,048,576 with
  long decode; inputs text, image, video, audio, documents; output text
  only; no free tier; USD 4.00 in and 20.00 out per million tokens;
  batch, flex and priority supported; explicit caching not supported
  (implicit only) [S9][S3].
- `gemini-4-neon`: frontier level, faster; 1M context; USD 3.00 in and
  15.00 out per million tokens; no free tier [S2][S3].
- `gemini-4-hydrogen`: speed and cost; 1M context; USD 1.50 in and 7.50
  out per million tokens; free tier exists but free content is used to
  improve Google's products [S2][S3].
- `gemini-4-argon`: deprecated. From 15 December 2026 requests route to
  Carbon at Carbon rates; replace the string now [S2][S3].
- `gemini-4-live`, `gemini-4-live-translate`: real-time speech models
  for the Live API; not film readers (`audio-models.md`) [S2].
- Thinking tokens are billed as output, so a viewer answer costs more
  than its visible length [S3]. `temperature`, `top_p` and `top_k` are
  ignored on Gemini 4 and 3.6+ and will become errors; do not send
  them [S10].

## Thinking levels and choosing among the three [S26][S29]

- Carbon: default `medium`; levels low, medium, high. Neon and
  Hydrogen: default `high`; low, medium, high, xhigh. `minimal` is not
  supported on Gemini 4; Flash-Lite 3.5 defaults to minimal.
- Google's guidance: Hydrogen for fast, cheap multimodal pipelines;
  Neon for deeper work with fewer tokens than Carbon; Carbon for
  long deep verification, and as the step up when Neon at high gets
  stuck; for yes, no or score answers consider `gemini-decision-1`.
- All three: 1,048,576-token window shared by input, thinking and
  output; default output cap 65,536 per foreground call; long decode to
  1,048,576 needs background or client continuation [S20][S21][S27].
- Hydrogen and Flash-Lite are on the free and paid tiers; Neon and
  Carbon need the paid tier [S29]. Flex, priority and batch are
  supported on all three [S20][S21][S9].
- Pair them: a stronger model on the first turn, then
  `previous_interaction_id` to Hydrogen for the cheap follow-ups [S29].

## Earlier Gemini 3 text models still listed

`gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`,
`gemini-3.1-flash-lite`, `gemini-3.1-pro-preview`,
`gemini-3-flash-preview`. Flash-Lite is the cheap bulk reader: USD
0.30 in and 2.50 out per million [S3]. The 3.8 and 3.6 Flash prices
double on 1 January 2027 (0.75 to 1.50 in, 3.75 to 7.50 out) [S3].
`gemini-2.5-flash` and `gemini-2.5-pro` are deprecated and route to
`3.5-flash-lite` and `3.8-flash` [S2]. Do not choose any of these for a
new viewer without a measured reason [judgment].

## Generative media models

- Video: `gemini-omni-1.2-flash` (`omni-generate.md`) and `genie-4`,
  a real-time interactive world model (24 fps 16:9, 48 kHz stereo,
  sessions over WebRTC and WebSockets, about USD 0.10 a second): a
  game-like product, not a film route [S2][S3].
- Pictures: `gemini-nano-banana-3`, `gemini-nano-banana-2.1`,
  `gemini-3.1-flash-image` (Nano Banana 2), `gemini-3.1-flash-lite-image`
  (2 Lite), `gemini-3-pro-image` (Pro), `gemini-2.5-flash-image`.
  Imagen 4 is shut down [S2][S13].
- Music: `lyria-3.5` (full song), `lyria-3-clip-preview` (30 s),
  `lyria-3-pro-preview`; `lyria-realtime-exp` shuts down 15 December
  2026 with no automatic rerouting [S2].
- Speech: `gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts`;
  transcription `gemini-transcribe-1` (recorded) and
  `gemini-transcribe-live-1` (streaming); `gemini-3.5-transcribe` is
  previous generation (`audio-models.md`) [S2].
- Other: `gemini-embedding-2` (text, image, video, audio, PDF in one
  space), `gemini-decision-1` (yes/no and score answers with zero output
  tokens, Decisions API), Deep Research agents [S2].

## Version names and aliases

- Stable names do not change. Preview names may be used in production
  but are deprecated with at least two weeks' notice [S2].
- A `-latest` alias is hot-swapped with two weeks' notice by email; never
  use one in a client record [S2][judgment].
- Pin the model string in every call and store it with the output, and
  store the `model` field the answer reports, because a routed request
  can answer from a different model [S1][S3].

## Checks

- Before any call, confirm the string is on the models page today; a
  string that was current at build time may be routed or shut down [S2].
- Re-read the deprecations page monthly and on any 4xx naming a model
  [judgment].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Traps

Re-read 2026-12-14 [S17411][S17417]:

- Carbon is not on the Free tier, and every thinking token is billed
  [S17417].
- Default `high` thinking on Neon and Hydrogen costs time and
  tokens; `xhigh` can overthink simple tasks [S17411].
- A small `max_output_tokens` truncates while still billing the
  thinking already done [S17411].
- Nano Banana models do not take `max_output_tokens` [S17411].
- Model names change; check [prices and quotas](prices-and-quotas.md)
  before quoting.
