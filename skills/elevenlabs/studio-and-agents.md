# Studio, projects and the agents platform

Verified: 2026-12-14

Only enough depth to say what the product would and would not use.

## What exists

- Studio API: create, update, delete and convert projects and chapters,
  snapshots, stream project or chapter audio, pronunciation dictionaries
  for a project, and create a podcast [S3]. Studio is an editor for large
  project files and is not eligible for zero retention [S29].
- ElevenAgents: conversational voice agents with telephony, tools,
  workflows and a WebSocket [S3]. Realtime v1 Mini and Max are complete
  voice-agent models, at USD 0.08 a minute of connected audio plus LLM
  tokens; Speech Engine is USD 0.08 a minute; burst pricing USD 0.16
  above the concurrency limit [S11][S1].
- Other groups in the index: flows, assets, audio native, history,
  tokens, webhooks, workspace and user management [S3].

## Would we use them?

- Studio projects: no for short marketing clips, which one speech call
  makes. Possibly for a long audiobook-style or podcast project where a
  person edits chapters in the app [judgment].
- Agents and Realtime: no. They serve live callers, a different product,
  and need their own consent, disclosure and recording rules; any
  automated calling or messaging must follow the policy and law [S14]
  [judgment]. A client who wants a phone assistant is a separate
  engagement, scoped with the client.
- Webhooks: yes, if a long job (dubbing, transcription) is added; the
  platform recommends them over polling [S38].
- History and usage endpoints: useful for reconciling spend against the
  price table; not wired [S3][judgment].

## Studio project settings (read 2026-12-14)

`POST /v1/studio/projects`, multipart, from the vendor's reference
[S14607]. Only `name` is required.

- Start from nothing, one of `from_url`, `from_document` (.epub,
  .pdf, .txt) or `from_content_json`; set at most one.
- `default_model_id`, `default_title_voice_id` and
  `default_paragraph_voice_id` set the base; `voice_settings` is a
  list of JSON strings (voice id, stability, similarity boost, style,
  speed, speaker boost) that overrides per voice.
- `quality_preset`: `standard` 128 kbps; `high` 192 kbps; `ultra`
  192 kbps with the best processing; `ultra_lossless` 705.6 kbps. All
  at 44.1 kHz. Left out, it takes the highest your tier allows.
- `volume_normalization` post-processes the download to audiobook
  loudness (`acx_volume_normalization` is deprecated). It is an
  audiobook target, not a broadcast or social one: see
  [judging output](judging-output.md) for the loudness the agency
  uses.
- `apply_text_normalization`: `auto`, `on`, `apply_english`
  (assumes English) or `off`; for Arabic and mixed copy use `off`
  and normalise in the script
  ([normalisation](normalisation-and-pronunciation.md)).
- `pronunciation_dictionary_locators`: JSON strings of dictionary id
  and version, applied to the whole project.
- `auto_convert` starts conversion at creation; `callback_url`
  receives `project_conversion_status` and `chapter_conversion_status`
  with `success` or `error` and the snapshot id.
- `auto_assign_voices` is marked alpha: never in a client run.
- State is `creating`, `default`, `converting` or `in_queue`; only
  download when `can_be_downloaded` is true.
- The reference lists regional servers (US, EU, India, Singapore
  residency); none is in the UAE, so a data-location promise needs
  [terms and rights](terms-and-rights.md) first.

## Choosing

- One 30-second spot or a reel voice-over: a single speech call, not
  a project (see [speech request](speech-request.md)); a project
  adds state and cost for no gain.
- A 10-minute explainer with five sections the client will want to
  revise one section at a time: a Studio project with chapters, so a
  change re-renders a chapter and not the whole file.
- A podcast or audiobook with a person editing in the app: Studio,
  with a callback URL and `auto_convert` off until the script is
  approved.
- A phone assistant: not this pack; it is a separate engagement.

## Traps

- `auto_assign_voices` is alpha and changes who speaks [S17406].
- Normalisation `auto` can misread Arabic and mixed copy; set `off`
  and normalise in the script [S17406].
- A download before `can_be_downloaded` is true returns nothing
  usable [S17406].
- `quality_preset` left out takes the top the tier allows, so a cost
  and size surprise; set it.
- Studio is not eligible for zero retention [S29].
