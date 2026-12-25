# Platform map

Verified: 2026-12-10. Pages: [S2][S3][S8][S9].

## How to pick a model

- The video note is written by `gemini-3.8-flash`
  (`tools/lib/motion-gemini.mjs`, 4or); change it there, not by hand.
- A model that watches and hears a finished film: a Gemini 4 model.
  Hydrogen is the cheap default, Carbon the strongest, Neon between
  [S2][S3]. Choose by test on the client's own films, not by name
  [judgment]; the product's viewer reads the model as a setting.

## Gemini 4 family (all on the Interactions API [S6])

- `gemini-4-argon`: deprecated. From 15 December 2026 requests route to
  Carbon at Carbon rates; replace the string now [S2][S3].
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
  stuck. Gemini judges nothing here (4nb).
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
`gemini-3-flash-preview`. Flash-Lite is the cheap bulk reader [S3].
`gemini-2.5-flash` and `gemini-2.5-pro` are deprecated and route to
`3.5-flash-lite` and `3.8-flash` [S2]. Do not choose any of these for a
new viewer without a measured reason; the note's Flash model is the
owner's choice (4or) [judgment].

## Generative media models

- Listed, not used here: `gemini-embedding-2` (text, image, video, audio, PDF
  in one space), `gemini-decision-1` (yes/no and score answers with zero output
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
