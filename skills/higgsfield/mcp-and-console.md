# Console, MCP and API

Verified: 2026-12-14

Read this to choose the door into Higgsfield and to know what each
door can do. The three differ; do not assume a field exists in all.

## The three doors

- REST API (api.higgsfield.ai): key id and secret, server side,
  endpoint ids like `bytedance/seedance-2.5/text-to-video`,
  documented per workflow [S1][S2]. What the product's adapter uses.
- Console (console.higgsfield.ai): where keys, balance, limits,
  webhook secret, training opt-out and per-model playgrounds live
  [S4][S8][S19][S21]. Availability is account specific [S1].
- MCP connector: tools for an assistant. The read-only one available
  to the agent here lists models, reads a model's parameters, lists
  generations, shows credit balance and selects a workspace; it cannot
  generate, edit, upload or buy [S31]. Generation runs in the full
  connector, which the owner adds to Claude [S31].

## Same model, different names and fields

The connector uses its own ids and parameters, which do not match the
API: `seedance_2_5` there has a `mode` (`t2v`, `omni_reference`,
`video_edit`, `video_extension`), `resolution` up to `4k` (unproven:
see seedance-2-5.md), `draft` (480p; not used here), `draft_job_id`,
`extension_mode` (`backward`, `forward`), and default `bitrate_mode`
`standard` [S23]. The API's Seedance 2.5 pages list 480p, 720p and
1080p only, default bitrate `high`, and no draft [S14][S15]. When a
number differs, the door you are using wins: read that door's own
schema. Never copy a connector field into an API body.

Other connector-only features seen in its list [S23][S24]:
- `ad_multiplier_v2` "Recreate": a 4 to 30 second source ad rebuilt
  for another audience, language, product, cast or setting, or only
  the hook (4 to 15 s) or CTA (4 to 5 s) regenerated and stitched back.
- Seedance 2.5 Flash (480p, 720p; references 10, 5, 5).
- Kling 4.0 and 4.0 Flash, Kling 3.0 Omni with `multi_prompt`.
- Cinema Studio video 3.0 and 4.0 with lighting rigs.
- FLUX 3 Video, MAGI-2, Grok Video 1.5 and Lite, MiniMax H3 and Max.
- Video tools: upscale (ByteDance; Topaz is dropped, 4do), HDR
  conversion, deflicker, reframe, background removal, dubbing, lipsync,
  voice change.
- Pictures: GPT Image 2.6 (the default; GIF and SVG output), Nano
  Banana 2.1 (new cartoon characters only), 3 (by name) and Pro,
  Seedream 5.5, Recraft V4.1, Soul 2.0, Soul Cinema, Marketing Studio
  Image, DTC Ads (`ms_image`, needs a `style_id`).
The API pages for developers document a smaller set (catalogue-
video.md, catalogue-picture.md); those extras are not callable by the
product's adapter.

## Rules

1. Before a paid generation in any door, quote and get a release.
2. The connector's `balance` and `models_get` are free reads; use
   them to check a field before writing a brief.
3. The connector's `draft` flag (480p, Seedance 2.5) and Flash are
   not used on client work (4db). Leave `resolution` at the delivery
   tier (choosing-a-model.md).
4. The owner, not the agent, adds connectors and tops up credit.

## Choosing

- Which door for a job: REST for anything the agency repeats and must
  cost; the console for keys, balance, the webhook secret and the
  training opt-out; the read-only connector only to read a model's
  parameters or a balance.
- A parameter seen in the connector: read it in the REST page before
  use; if the REST page lacks it, the API cannot take it.
- A connector-only feature (Recreate, Kling 4.0): a quoted one-off the
  managing director approves, run by the owner's own connector, not an
  adapter.
- Not suited: copying a connector id into an API body, or buying
  through any door the agent holds; the agent never tops up.

## Traps

- The connector and the API name a model differently; match by the
  table above before copying a parameter.
- Funds added to the API balance expire after one year [S17435].
- Console limits are per account and model; read them before a batch
  [S17431].
