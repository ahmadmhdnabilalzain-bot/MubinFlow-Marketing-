# Maker facts: Google video (Veo 3.1, Gemini Omni Flash)

Read 2026-12-11 from Google's own pages, named in each section. Nothing
generated, no sign-up. "Not found" means the page does not say.

Record only. Our films are made with Muse Video 2 or Happy Wan (not Prime),
at 720p or 1080p, never 4K.
Veo and Omni are not ours.

## Veo 3.1: where it can still be called

- Gemini API: the Veo 3.1 preview models (`veo-3.1-generate-preview`,
  `-fast-` and `-lite-`) were shut down on 22 October 2026. Google's
  video page tells developers to move to Gemini Omni Flash, or to the
  GA Veo models on its enterprise platform. Source:
  `ai.google.dev/gemini-api/docs/video` (read 2026-12-11).
- Enterprise platform (Google Cloud): `veo-3.1-generate-001` and
  `veo-3.1-fast-generate-001` are GA, released 17 November 2025,
  retirement "May 4, 2027 or later". `veo-3.1-lite-generate-001` is a
  preview, released 2 April 2026. Source: Google Cloud page "Veo 3.1",
  last updated 2026-12-09 (read 2026-12-11).
- Consequence for us: a direct Veo route needs a Google Cloud project in
  `us-central1`, not the Gemini API key we hold for Omni. Not built.

## Veo 3.1 limits (Google Cloud page)

- Lengths 4, 6 or 8 s; reference-image mode only 8 s. Up to 4 videos a
  prompt. Ratios 9:16 and 16:9 only. 24 fps, `video/mp4`.
- Input image up to 20 MB. Input resolutions 720p and 1080p. Output:
  720p, 1080p, and 4K on the full model only (Fast and Lite stop at
  1080p).
- Modes: text, image, first and last frame, extend, reference images
  (asset images; Lite has no reference images and no image input in its
  modality line). Sound generation and C2PA content credentials are
  listed as supported. Prompt language listed: English.
- Quota line: 50 requests a minute per base model, one region.
  Provisioned throughput supported; pay-as-you-go and batch listed as
  "not supported" on this page (the page does not say how a new account
  is billed; not found).

## Veo 3.1 prices (Google Cloud pricing page, 2026-12-11)

Listed "per 1 count"; the page does not define a count here, so read it
as per second only after a bill proves it (not confirmed).

| Model | With audio 720p / 1080p / 4K | Silent 720p / 1080p / 4K |
|---|---|---|
| Veo 3.1 | 0.40 / 0.40 / 0.60 | 0.20 / 0.20 / 0.40 |
| Veo 3.1 Fast | 0.10 / 0.12 / 0.30 | 0.08 / 0.10 / 0.25 |
| Veo 3.1 Lite | 0.05 / 0.08 / not listed | 0.03 / not read / not read |

Higgsfield's own Veo 3.1 page (`video-other-models.md`) lists quality
basic/high/ultra and variants preview/fast. Google's page names none of
those words: they are Higgsfield's labels, not Google's fields.

## Gemini Omni Flash (`gemini-omni-1.2-flash`)

Sources: `aistudio.google.com/docs/omni`, `/docs/video`, `/docs/pricing`
(read 2026-12-11). Omni 1.1 is deprecated: calls to it are routed to 1.2
at 1.2 rates.

- Call: Interactions API (`client.interactions.create`), not the old
  long-running Veo operation. Video returns base64 in `steps`; the
  `output_video` shortcut exists only in the SDK.
- `response_format`: `aspect_ratio` "9:16" or "16:9" (16:9 default);
  `resolution` 360p, 720p (default), 1080p (upscaled), 4k (upscaled);
  `duration` whole seconds 3 to 15, default 10. A duration set here
  beats any length written in the prompt; over 15 returns an error.
- Modes: text, image, first and last frame (3 to 10 s only), subject
  reference (up to 6 reference images; up to 3 per character, 2
  characters), edit (own or uploaded video up to 15 s), extend (adds 3
  to 10 s, 30 s total, uses the last 10 s of the source).
- Reference videos: 11 to 15 s clips take 1 (up to 3 s long); 3 to 10 s
  clips take up to 3 (3 s each). Video audio is ignored. Only for new
  clips, not for edit or extend.
- Optional `task` in `video_config`: text_to_video, image_to_video,
  reference_to_video, edit, extend. Google says try plain prompting
  first; `task` adds strict limits. Control strings such as
  `<FIRST_FRAME>` are deprecated: say in words what each image does.
- Not supported: audio inputs or audio references, voice editing,
  system instructions, temperature, top_p, stop sequences, negative
  prompts as a field (write "do not ..." in the prompt), YouTube
  sources, provisioned throughput.
- Regional: editing or extending an UPLOADED video is not available in
  the EEA, Switzerland and the UK; images of minors cannot be uploaded
  or edited there; certain recognisable people cannot be uploaded.
- Provenance: every clip carries SynthID. Safety filters run on prompt
  and output and vary by region.
- Language: English fully supported; other languages "not evaluated".
  This matters for Arabic prompts and Arabic speech: not found stated.

## Omni prices (Gemini API pricing page, paid tier)

- Output video 12.00 USD per million tokens; 5,792 tokens a second at
  720p. Effective per second: 360p 0.023; 720p about 0.07; 1080p 0.104;
  4K 0.209. Input 1.50 per million (text, image, video). A 10 s 720p clip
  is about 0.70, a 15 s clip about 1.04. No free tier for this model.

## Known behaviours the maker states (no fault list is published)

- Left alone, Omni writes "a few different shots" with a story of its
  own. A single scene must be asked for ("single continuous shot",
  "no scene cuts").
- Audio is made by default and may not suit: say what sound, and say
  "no dialogue" or "no extra sound effects" to cut it.
- Edit prompts work when short; long ones change things unasked. Add
  "keep everything else the same".
- Text in frame is said to render readably if the words are written in
  the prompt; Arabic is not mentioned (not found).
- Timed prompts work in plain words ("0-5 s ... 5-10 s ...").

## Differences from Higgsfield's pages

- Higgsfield: Omni takes up to 7 images and 3 videos. Google: 6 images
  across all durations; 1 or 3 reference videos by length.
- Higgsfield: 3 to 15 s, 360p to 4k, ratios 16:9 and 9:16: matches.
- The Veo preview names are gone from the Gemini API, so no Veo route there.
