# Genjutsu

Verified: 2026-12-10

Read this to move motion from one clip onto a new subject, swap an
object in footage, or restyle a clip. Genjutsu is Higgsfield's house
video-to-video family; three workflows [S12].

## Endpoints

- `higgsfield/genjutsu/motion-transfer/v1.0`: a source video's motion
  drives the subject in reference pictures [S28].
- `higgsfield/genjutsu/object-swap/v1.0`: swap an object in footage;
  same fields as motion transfer, and the source must have at least
  409,600 pixels a frame (width times height; 640 by 640 is about the
  floor) [S54].
- `higgsfield/genjutsu/restyle/v1.0`: restyle a clip by preset; see
  below [S55].
Use the `higgsfield/` spelling; legacy misspelt paths still answer for
old clients but are hidden from discovery [S28][S54].

## Restyle, read today [S55]

- Five inputs only: `video_url`, `preset_id`, `image_urls`, `prompt`,
  `resolution`. Batch, duration, ratio, FPS, seed, background image
  and provider are not exposed.
- `preset_id` (required UUID) comes from
  `GET /models/higgsfield/genjutsu/restyle/v1.0/presets`, which lists
  the system presets (`id`, `name`, `preview_url`) by name and id. A
  hidden or removed preset fails; no style is substituted. One preset
  per request; no personal presets.
- Source: at least 4 s, at most 200 MiB (counted even if trimmed);
  only the first 30 s are used, audio included; original audio is
  kept, with no new-soundtrack control; output length and FPS may
  differ from the source.
- `image_urls`: optional, up to 5 character pictures, up to 64 MiB
  each, JPEG or PNG practical; with none the source subjects are
  restyled; with several, describe each one's role in the prompt, as
  there is no mapping field. `prompt` up to 10,000 characters;
  resolution strings are case-sensitive; send `[]` or "" not null.
- Approximate price per source second, rounded up to whole seconds
  after trimming: 480p USD 0.318, 720p 0.681, 1080p 1.632 [S55]. An
  8.1 s source bills as 9 s. Restyle is the costliest film workflow
  read here: trim the source to the beat you need.
- Preserved: motion, composition, audio; guidance does not guarantee
  exact preservation.

## Motion transfer fields [S28]

- `video_url` (required, public, up to 2083 characters).
- `image_urls` (required, 1 to 8 pictures, the subjects).
- `prompt` optional, up to 10,000 characters, default empty.
- `resolution` 480p, 720p (default), 1080p.
- No `duration` field: the source must be at least 4 s; over 30 s is
  trimmed to 30 s; output length follows the prepared source.
- `additionalProperties` false.

Connector variants: Genjutsu (1 to 49 pictures) and Genjutsu Lite
(1 to 10, output capped at 15 s) [S23]; price reading: console shows
Genjutsu from a higher per-second rate than most film (adapter
tables; quote with `/estimate`).

## Craft

1. Source clip: a clean performance, single subject, stable camera,
   full body visible if the subject is a full figure. Occlusions and
   fast cuts in the source become artefacts.
2. Subject pictures: front-facing, evenly lit, the same outfit the
   final should wear, plain background; add side views if allowed.
3. Match scale and framing: a close-up source onto a full-length
   picture breaks.
4. Prompt only what the pictures cannot say (setting, light); keep it
   short.
5. Check hands and feet first: transfer fails there before faces.

## Where it earns its place

- A real presenter's gesture applied to an approved brand mascot or
  generated character, so delivery stays on-brand.
- Re-using one good performance across product variants.
It does not make speech: no lip movement from audio. Lipsync is a
separate connector tool [S23].

## Rights

The source clip and the pictures must be cleared: a person's likeness
in either needs consent (terms-and-ownership.md, uae-use.md). Do not
transfer a recognisable person's motion onto another's likeness.

## Failure modes

- Source under 4 s: refused. Source over 30 s: silently trimmed.
- Limbs melt on fast spins; re-shoot the source slower.
- Face drifts from the picture: add a second, closer reference.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
