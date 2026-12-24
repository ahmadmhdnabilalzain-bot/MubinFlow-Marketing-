# Higgsfield video models: Cinema Studio and Kling

Dated 2026-12-10. Same sources and reading rules as `video-seedance.md`.

Superseded as routing: films are made with Muse Video 2 or Happy Wan only (not
Prime), no 4K anywhere and no generation upscaler. The "pick when" and "never
for" lines below are what the record found, not what we route to.

## Cinema Studio 4.0 (`cinematic_studio_video_4_0`)

- Is for: film with director controls: era, camera body, lens, aperture,
  montage pacing, genre, light and colour palette, on a Seedance-class
  engine (same four modes as Seedance 2.5).
- Inputs: 4 to 30 s; 480p to 1080p (page lists 4K); sound on by default;
  bitrate; references up to 30 images, 10 video, 10 audio; ratios auto,
  21:9 to 9:16. Light: a preset, a saved preset, or a custom rig
  (ordered sources, the first is the key; direction among 26 positions,
  colour, brightness, diffuse).
- Price: not published per second. Pick when: the brief names a camera,
  a lens, an era or a lighting plan, or you want a graded look chosen
  from a menu and not written. Never for: a shot that needs nothing but
  a plain action (Seedance 2.5 is simpler).
- Samples: 23 viewed, mean 5.7, 1.8 faults a clip: the fewest faults
  of the large sets. Its multi-shot prompts used "Opening frame",
  numbered shots with times and "image reference n" matches.

## Cinema Studio 3.5 (`cinematic_studio_video_3_5`)

- Is for: multi-shot film with named controls. Up to 6 shots by
  `multi_prompt` (prompt and seconds each); `camera_style` (classic
  static, silent machine, one take, epic scale, intimate observer,
  impossible camera, documentary snap, raw chaos, dreamy flow);
  `light_scheme` (soft cross, contre-jour, overhead fall, window,
  practicals, silhouette); `color_grading` (naturalistic clean, bleached
  warm, hyper neon, teal-orange epic, sodium decay, cold steel, bleach
  bypass, classic B&W); a style prompt up to 2,000 characters.
- Inputs: 4 s or more (default 15); 480p to 1080p; audio off by default;
  prompt language `zh` by default (set `en`); 15 media in all.
- Pick when: one sequence needs named camera, light and grade, with
  shots listed. Never for: English prompts left at the default language.

## Cinema Studio 3.0, v2 and v1

- 3.0 (`cinematic_studio_3_0`): 4 to 15 s; 480p to 4k; genre; audio off
  by default; one image, first or last frame. Pick when: 4K from a still
  is needed and 4.0 is not proven.
- v2: 3 to 12 s; `pro` or `std`; genre (incl. western, suspense,
  intimate, spectacle); speed ramp; multi-shot; `cfg_scale` 0 to 1.
- v1: 5 or 10 s; slow motion; sound. Never for new work.

## Kling family

- Kling 4.0 (`kling4_0`): modes text, image (ordered keyframes),
  reference, video-edit; 720p, 1080p (default), 4k; SDR or HDR (HDR at
  1080p or 4k); 3 to 30 s (default 10); up to 7 element ids; 10 images,
  5 videos. API from USD 0.126 a second. Pick when: keyframes in order
  or a stored character (elements) must hold; HDR is wanted. Never
  for: cheap drafts. Samples: 4 viewed, mean 5.5.
- Kling 4.0 Flash: 720p, 3 to 20 s, same modes; API USD 0.094 a
  second. Pick when: a motion test. Never for: delivery.
- Kling 3.0 (`kling3_0`): `std`, `pro`, `4k`; 3 to 15 s; sound on or
  off (off lowers credits); first and last frame; ratios 16:9, 9:16,
  1:1. Samples: 8 viewed, mean 5.8, 1.4 faults (the fewest).
- Kling 3.0 Turbo: 720p or 1080p, 3 to 15 s, one start frame; budget.
- Kling 3.0 Omni (`kling_o3_image_reference`): up to 7 reference
  images; multi-shot with `multi_prompt` ({prompt, duration} items).
  Omni (Frames): first and last frame. Omni Edit: edit a source video
  with text and up to 4 images; `std`, `pro`, `4k`.
- Kling 3.0 Motion Control: one image and one video; the image's
  subject performs the video's motion; background from image or video.
- Kling 2.6: 5 or 10 s, sound, one start frame; older.
- Pick Kling when: motion transfer, element-held characters, or
  multi-shot with listed shots at 1:1. Never for: audio references or
  clips over 30 s.
