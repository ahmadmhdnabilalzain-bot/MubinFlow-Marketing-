# Studio, projects and the agents platform

Verified: 2026-12-10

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
