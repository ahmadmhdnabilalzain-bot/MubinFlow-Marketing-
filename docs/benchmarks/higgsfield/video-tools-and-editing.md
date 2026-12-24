# Higgsfield video tools: motion transfer, editing, finishing

Dated 2026-12-10. Same sources as `video-seedance.md`. Prices: only the
API list figures are public; credit costs show in the app.

Superseded as routing: films are made with Muse Video 2 or Happy Wan only (not
Prime), no 4K anywhere and no generation upscaler. The "pick when" and "never
for" lines below are what the record found, not what we route to.

## Motion transfer and replacement

- Genjutsu (`hf_mult_motion_control`): one reference video's motion
  drives the subjects of 1 to 49 images; 480p, 720p (default), 1080p; no
  ratio (follows the video). API USD 0.154 a second. Lite: output capped
  at 15 s, up to 10 images; API USD 0.074. Pick when: a real performance
  (or a stock clip we own) must move our character or product. Never
  for: a video whose people have not consented or that we do not hold.
- Genjutsu replace (`hf_mult_replace_object`, Lite): swap objects in a
  4 to 30 s video from 1 to 30 images; 480p to 1080p (Lite lists 4k).
  Pick when: a product swap in a locked shot. Never for: moving
  cameras with heavy occlusion (no public sample shows it works).
- Isekai (`cameo`): replace the people in a 4 to 30 s video with the
  people in photos (1 to 10), keeping motion, framing and sound, or run
  a template. Only photos of people who agreed. Pick when: a consented
  actor swap. Never for: anyone who has not agreed.
- Kling 3.0 Motion Control: see `video-cinema-and-kling.md`.
- Draw To Video: one sketch image plus a driving video; 480p to 1080p.
- Intone (`intone`): talking head; one or two characters speak one to
  six recordings (2 to 30 s in all); optional location image; up to five
  shots staged by prompt; 480p to 1080p (default 1080p); 21:9 to 3:4.
  Pick when: a spokesperson or a two-hander from a still and a voice.

## Editing Room (clips of 0.5 to 30 s)

- Edit (`videoshop_edit`): change what a prompt asks, optionally inside
  a box (x, y, w, h as fractions); 480p to 1080p.
- Relight (`videoshop_relight`): placed lights (1 to 4, from a preset),
  words, or an image; light keys over time; nudges (brighter, darker,
  warmer, cooler, stronger, subtler).
- Camera Move (`videoshop_camera_move`): `move` with a preset slug, or
  `angles` (azimuth, elevation, shot size ws, ms, cu); `reference` or
  `edit` render (edit stays closer to the clip and is priced as an edit).
- Genjutsu (`videoshop_genjutsu`): swap an object from 1 to 30 images.
- Pick when: a good shot has one fault (light, an object, a camera).
  Never for: a clip over 30 s (cut it first). Proof: our own failed
  shot, before and after.

## Finishing

- Upscale: Topaz (`topaz_video`: 1080p or 2160p; models slp-2.5, prob-4,
  ahq-12, iris-3, rhea-1, ghq-5, thd-3, slf-1, slc-1; frame
  interpolation apo-8 or chr-2), Bytedance (`bytedance_video_upscale`:
  1080p, 2k, 4k; 24 to 60 fps; presets common, aigc, short_series, ugc,
  old_film; standard or pro), and a plain Video Upscale. FPS Boost:
  ByteDance (24 fps or more) or Topaz, 16 to 120 fps. Hyperion 2.5:
  SDR to HDR (H.265, ProRes MOV, EXR zip). Deflicker: removes flicker.
- Viewed Topaz film upscales: 3, mean 5.3; two flickered. We do not upscale a
  film; the only enlargement is a plain resize from 720p to 1080p.
- Reframe: re-frame a video to 21:9 through 9:16, optional anchor frame
  and two guide images. Pick when: 16:9 to 9:16 without a re-shoot.
- Background removal (`video_background_remover`, `sam_3_video` Remove
  Background with a mask): one source video. Depth Anything: a depth
  map (VDA small, base, large; colour maps).
- Sync Lipsync 3 (`sync_so`): re-sync lips to audio; sync modes bounce,
  loop, cut_off, silence, remap; speaker detection; up to 100 segments.
- Voice Change (`voice_change`): replace the voice in a video with a
  preset or element voice. Dubbing: ElevenLabs or Seed Audio 1.5 into
  30 languages including Arabic (`ara`).
- Marketing Studio Video (`marketing_studio_v2_video`): types 2d_motion,
  hypermotion, mixed_media, saas_motion (from a brand URL), ugc,
  video_mode, ugc_v2, product_link, ad_reference, app_video; 4 to 30 s
  (motion types 5 to 15); batch 1 to 4. Reference Video recreates a 4 to
  30 s ad with our character and product. Pick when: UGC or product
  motion ads in a template.
