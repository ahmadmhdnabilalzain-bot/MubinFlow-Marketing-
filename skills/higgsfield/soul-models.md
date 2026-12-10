# Soul models

Verified: 2026-12-10

Read this for portrait, fashion, editorial and "UGC" stills, and for
training a reusable character (Soul ID).

## SOUL V2 text to image [S32]

Endpoint `higgsfield-ai/soul/v2/standard`. Fields:
- `prompt` (required).
- `aspect_ratio`: 9:16, 16:9, 4:3, 3:4, 1:1 (default), 2:3, 3:2.
- `resolution`: 720p (default) or 1080p.
- `enhance_prompt`: default false.
- `custom_reference_id` (a completed Soul ID of this account),
  `custom_reference_strength` 0 to 1, default 1.0.
- `style_id` (UUID; default `3db34ab5-3439-4317-9e03-08dc30852e69`),
  list them with `GET /v1/text2image/soul-styles/v2`.
- `style_strength`: accepted but currently has no effect.
- `seed` 1 to 1,000,000; default random.
- `batch_size`: 1 or 4 only.

Page notes that bite:
- With a character reference use strength above 0: the schema
  accepts 0 but the runtime fails on it.
- Short prompts in the general style may be enhanced automatically
  even when `enhance_prompt` is false.
- Explicit `seed: null` is invalid; omit the field.
- A price: console shows Soul 2 from a very low rate; quote [table].

## SOUL Cinema, read today [S52]

`higgsfield-ai/soul/cinema`: `prompt`; `resolution` 720p (default) or
1080p; ratios 9:16, 16:9, 4:3, 3:4, 1:1 (default), 2:3, 3:2;
`enhance_prompt` (default false); `batch_size` 1 or 4; `seed` 1 to
1,000,000; `custom_reference_id` and `custom_reference_strength`.
- Passing a character reference turns prompt enhancement on even when
  `enhance_prompt` is false; the style is fixed and any `style_id` is
  ignored; the model may be missing from discovery but an authorised
  request can use the endpoint id directly [S52].
- SOUL (standard) `higgsfield-ai/soul/standard` not re-read
  [table][unverified]: styles with adjustable strength; console rate
  from about USD 0.094 a picture.
- Connector `soul_cinematic` takes 1.5k and 2k tiers [S24].

## Soul ID: train a character [S34]

- `POST https://api.higgsfield.ai/v1/custom-references`, JSON,
  `name` (up to 100), `model_version` `v1` (default), `v2` or `cinema`
  (match the family you will generate with), `input_images` 1 to 100
  objects `{"type":"image_url","image_url":"..."}`.
- Response: `id`, `name`, `model_version`, `status`, `thumbnail_url`,
  `created_at`, `in_progress_at`, `fail_reason`; no `request_id`.
- Poll `GET /v1/custom-references/{id}`: `not_ready`, `queued`,
  `in_progress`, `completed`, `failed`.
- Then pass the id as `custom_reference_id` to the matching Soul
  endpoint. References are scoped to the account.
- Too many in training: 429 with `Retry-After`, nothing charged
  [S34]; the rate page's example says a limit of 2 at once [S8].
- The adapter cannot train (adapter.md).

## Craft

1. Soul is for people photographed as people: skin, fabric, street
   and studio light. Write like a photo brief: subject, outfit,
   place, light, lens, mood (prompting-picture.md).
2. Train a Soul ID only from a person who has given written consent
   for AI likeness use, and for a client's own brand ambassador or
   an invented character; never a public figure (uae-use.md).
3. Training set: 10 to 30 sharp pictures, varied angles, light and
   expressions, one person per picture, no filters [judgment]; the
   page allows 1 to 100 [S34].
4. Fix seed and style while iterating on wording; change one thing
   at a time.
5. Use batch 4 to choose among faces, then finish only the winner.

## Failure modes

- Face drift between sessions: strength too low or training set too
  narrow.
- Strength 0 with a reference: runtime failure [S32].
- Style strength tweaks do nothing today [S32].
- Hands and teeth: inspect at 100 per cent (judging-output.md).

Guidance for marketers, not legal advice; confirm with counsel before
acting.
