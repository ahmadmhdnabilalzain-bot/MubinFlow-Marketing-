# Genjutsu

Verified: 2026-12-10

Read this to move motion from one clip onto a new subject, swap an
object in footage, or restyle a clip. Genjutsu is Higgsfield's house
video-to-video family; three workflows [S12].

## Endpoints

- `higgsfield/genjutsu/motion-transfer/v1.0`: a source video's motion
  drives the subject in reference pictures [S28].
- `higgsfield/genjutsu/object-swap/v1.0` and `.../restyle/v1.0`:
  replace an object, or restyle by preset. Restyle needs a
  `preset_id` the sheet cannot carry [table][unverified].
Use the `higgsfield/` spelling; a legacy misspelt path still answers
for old clients but is hidden from discovery [S28].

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

Guidance for marketers, not legal advice; confirm with counsel before
acting.
