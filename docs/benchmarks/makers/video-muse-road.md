# Muse Video 2: fields and limits

fal's five endpoint pages and Meta's API pages, read 2026-12-24.

## Fields on fal

- Official: endpoints: text, image, reference, video-to-video and
  continue; the endpoint is the mode, and there is no sound switch: every
  clip has sound.
- Official: `prompt` 1 to 32,000 characters (31,964 for a first frame).
- Official: `duration` 4 to 30 whole seconds; fal's default is 5.
- Official: `resolution` 720p only, the default.
- Official: `aspect_ratio` 16:9 (default), 9:16, 1:1, 4:3, 3:4, 21:9;
  with a first frame or a source clip, omitted means the nearest one.
- Official: `image_url` is the first frame (image endpoint).
- Official: `reference_image_urls` up to 20; `reference_audio_urls` up to
  5, only the first 30 s of each used.
- Official: `video_urls` up to 5, each 4 s or more, 30 s together;
  converted to the output size at 24 fps (video-to-video).
- Official: `video_url` is the clip to continue, 4 s or more; only its
  last 30 s are sent and only the new footage returns.
- Official: USD 0.08 a second made, and the same per second of input
  video processed on edit and continue.
- Reported: our request builder refuses only past the maker's limit; 300
  words is our own advice.

## Input clips and output

- Official: output is MP4, H.264, 24 fps, AAC; 1280x720, 720x1280,
  960x720, 720x960, 720x720 or 1680x720 by ratio.
- Official: send clips as MP4 or MOV, exactly an output size, exactly
  24 fps, no rotation flag, sound starting on the first frame, stereo.
- Official: resize and encode once; a near-miss shape is cover-cropped,
  any other asks which of crop or pad.
- Official: a short sound tail is filled by playing its last
  milliseconds backwards, not silence; join new footage at the output
  size, matching colour standard, with a 10 ms crossfade if needed.
- Official: HDR clips are turned to SDR; convert them first.
- Official: WAV is best for voices; keep a given MP3 as it is.

## Safety and keeping

- Official: famous people and studio characters are refused, in words or
  pictures; a check runs on the finished clip, and a blocked job fails
  with the reason; change the words or the references.
- Official: Meta's own API keeps a clip 30 days and does not offer zero
  data retention; we take the file at once from fal.
