# Interactions API

Verified: 2026-12-10. Pages: [S6][S17][S14][S16]. The Interactions API
has been generally available since June 2026 and is the recommended
interface; `generateContent` still works but is legacy, and new models
and capabilities launch on Interactions first [S6].

## The call

- REST: `POST https://generativelanguage.googleapis.com/v1beta/
  interactions`, key in the `x-goog-api-key` header only [S6][S17].
- SDKs: Python `google-genai` and JavaScript `@google/genai` from
  2.3.0; Go and Java also supported [S6].
- Required: `model` (or `agent`) and `input` [S17].
- `input`: a string, a list of content parts (`text`, `image`, `video`,
  `audio`, `document`), or steps [S17].
- Read the answer from `steps[]`, the part of type `model_output`, not
  from SDK convenience fields such as `output_video` or `output_text`,
  which exist only in SDKs [S1][S6].

## Request fields that matter

- `generation_config`: `thinking_level` (`minimal`, `low`, `medium`,
  `high`, `xhigh`), `thinking_summaries` (`auto`, `none`),
  `max_output_tokens`, `seed` (decoding reproducibility), `stop_sequences`,
  `tool_choice`, and `video_config.task` [S17]. Omni does not support
  stop sequences or temperature; Gemini 4 ignores `temperature`, `top_p`
  and `top_k` [S1][S10].
- `system_instruction`: a string; it is interaction-scoped, so repeat it
  on every turn [S17][S6]. (The product's viewer does not send one:
  `adapters-today.md`.)
- `response_format`: an object or list, one of text, image, audio or
  video formats. Text with `"mime_type":"application/json"` and a
  `schema` makes the answer follow a JSON Schema [S16][S17].
- `previous_interaction_id`: continue a stored interaction; tools,
  system instruction and generation config do not carry over [S6].
- `store`: default true. False blocks later `previous_interaction_id`
  use and background runs [S6].
- `background`: true runs asynchronously; poll status [S6][S4].
- `stream`: true returns server-sent events; errors arrive as events
  with `event_type: "error"` [S14].
- `service_tier`: `standard`, `flex`, `priority` [S17]. Whether a model
  supports flex or priority is on its model page (Carbon: yes) [S9];
  Omni lists neither [S3].
- `cache_control`: request-level prefix caching control [S17].
- Header `api-revision`: the product's image adapter sends a dated
  revision; the pages read here do not document it [unverified].

## The answer

- `id`, `status` (`in_progress`, `requires_action`, `completed`,
  `incomplete` for results cut short, and failed states), `model` (the
  model that answered), `steps`, `usage` [S17].
- `usage`: `total_input_tokens`, `total_output_tokens`,
  `total_thought_tokens`, `total_tool_use_tokens`, `total_cached_tokens`,
  `total_tokens`, and `input_tokens_by_modality` [S17]. Cost from these
  is truth; a table estimate is not (`prices-and-quotas.md`).
- Step types seen: `user_input` (only on `get`), `thought`,
  `model_output`, `function_call`, `function_result`,
  `processing_call`, `processing_result` (agentic video) [S6][S4].

## State and retention

- Paid-tier interactions are kept 55 days, free tier 1 day. A project
  can shorten the window to 7, 14 or 28 days in AI Studio. Delete one
  with the delete method; logs can be removed in AI Studio [S6].
- Chained models must accept the earlier output type: a conversation
  that produced an image cannot continue on a text-only model [S6].
- Not yet on Interactions: the Batch API, automatic function calling in
  Python, explicit caching [S6].

## Background execution [S27]

- `background: true` returns an id at once with `in_progress`; poll
  `GET /interactions/{id}` every few seconds. States: `in_progress`,
  `requires_action`, `completed`, `failed`, `cancelled`.
- It needs `store: true`; with `store: false` the call is 400. A
  `previous_interaction_id` onto an in-progress interaction is 400.
- Supported for Gemini 4, Gemini 3.8 Flash and managed agents; Omni is
  not listed, and the Omni page tells you to set `background=false`
  [S27][S1].
- Quota and rate errors surface late: `create` can return 200 and the
  interaction then ends `failed` with `RESOURCE_EXHAUSTED` in `errors`.
  Always read `status` and `errors`, not only the HTTP code.
- `POST /interactions/{id}/cancel` stops a run; `DELETE` removes it.
- A stream can resume with `last_event_id`.
- Retry transient failures by starting a new interaction with backoff;
  daily quota failures continue until midnight Pacific.

## Streaming and long calls

For long or agentic calls use streaming or background execution: a
synchronous call that suffers backend retries can outlive the
connection or token window and surface as a 401 or a timeout [S4].

## Structured output limits

Supported types string, number, integer, boolean, object, array, null.
`minLength`, `maxLength`, `minProperties`, `maxProperties`, `uniqueItems`
and `contains` are ignored; `minItems`, `maxItems` are enforced. A schema
that is too deep or branching returns 400 INVALID_ARGUMENT: flatten it,
shorten keys, mark fields required, trim enums [S16]. Always validate
values yourself; valid JSON can still be wrong [S16].

## Pitfalls

1. Reading `output_text` or `output_video` when calling REST gives
   nothing: read `steps`.
2. A retry after a lost connection can bill twice (`errors-and-
   recovery.md`).
3. A pinned model that Google routes answers under another model name:
   store the answer's `model`.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17414]: requests are stored by default
(`store=true`); `previous_interaction_id` needs the store; stateless
use sends the full history.

- A multi-turn Omni edit: stateful with `previous_interaction_id`.
- A client's confidential footage: `store=false`, and resend context;
  see [terms and rights](terms-and-rights.md).
- Mixing models in one chain: the later model must accept the earlier
  one's output types, so check before chaining.
- Not suited: stateful chains for one-shot jobs; they keep data you
  then have to delete [S17414].
