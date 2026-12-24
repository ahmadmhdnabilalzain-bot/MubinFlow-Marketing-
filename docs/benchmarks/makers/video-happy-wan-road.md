# Happy Wan: fields, defaults and limits on the road we call (fal)

Read 2026-12-23 from fal's five endpoint pages and the maker's pages.
`official` = a page says it; `reported` = our own practice.
Writing advice: [video-happy-wan.md](video-happy-wan.md).

## Endpoints

- Official: `alibaba/happy-wan/` + `text-to-video`, `image-to-video`,
  `reference-to-video`, `edit-video`, `extend-video`. The endpoint is
  the task: fal takes no task type field.

## Fields

- Official: `prompt` (needed, 1 to 25,000 characters; English or
  Chinese per the maker; extra text is cut there).
- Official: `resolution` 480p, 720p, 1080p; default 1080p.
- Official: `aspect_ratio` adaptive (default), 21:9, 16:9, 4:3, 1:1,
  3:4, 9:16. Not a field of edit or extend; they follow the source.
- Official: `duration` 2 to 45 whole seconds; fal's default 5; null lets
  the model choose (the maker's own default is its own choice). Not a
  field of edit: it follows the source and may come out about 0.2 s
  short.
- Official: `audio` default true; false gives a silent file; same price.
- Official: `enable_safety_checker` default true; turning it off needs
  account approval, so we never send it.
- Official: image-to-video: `start_image_url`, `end_image_url`, either
  or both, no reference media.
- Official: reference-to-video: `reference_image_urls` (up to 50),
  `reference_video_urls` (up to 10, 45 s in all), `reference_audio_urls`
  (up to 10, 45 s in all); 70 items in all.
- Official: edit: `video_url` is Video 1; extra reference films count
  from Video 2 (all films together 45 s); reference pictures and sound
  are allowed.
- Official: extend: `video_url` is Video 1; `duration` is the new piece
  only; extra reference films are allowed, not pictures or sound.
- Official: every reply has the film file and its length.

## Files we send

- Official: pictures: JPEG, PNG (avoid transparency), BMP, WEBP, HEIC,
  HEIF, TIFF, GIF (first frame only as a frame); 240 to 8,000 px a side,
  shape at most 8:1, up to 30 MB.
- Official: films: mp4 or mov (H.264 or H.265; AAC or MP3, PCM in mov),
  2 to 45 s each, 45 s in all, 24 to 60 fps, 240 to 4,096 px, shape at
  most 8:1; fal caps each file at 100 MB (maker 200 MB).
- Official: sound: wav or mp3, 2 to 45 s each, 45 s in all, 15 MB each.

## Output and billing

- Official: mp4 at 24 fps, up to 45 s.
- Official: seconds of input film are billed as well as output (edit,
  extend, reference films). Failed tasks are not billed. Prices are in
  `packages/media-gen` and video-alibaba.md, never typed into a prompt.
- Official: we call fal, so the maker's own fields (`reference_task_type`,
  `dynamic_range`, `return_last_frame`, `output_format`, `watermark`,
  4K and HDR on the fast tier) are not ours to send.

## Before sending

- Reported: cap our own request at 6,000 characters and warn past 450
  words; the maker allows far more, so raise the cap only on evidence.
- Reported: a first frame cannot join references: pick one road.
- Reported: use it for a start or end frame, 1080p, or over 30 s; no
  model is fixed to a kind of shot.
