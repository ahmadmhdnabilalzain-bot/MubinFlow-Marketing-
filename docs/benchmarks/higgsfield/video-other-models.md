# Higgsfield video models: MAGI-2, MiniMax, FLUX, Veo, Gemini, Grok

Dated 2026-12-10. Same sources as `video-seedance.md`.

Superseded as routing: films are made with Muse Video 2 or Happy Wan only (not
Prime), no 4K anywhere and no generation upscaler. The "pick when" and "never
for" lines below are what the record found, not what we route to.

## MAGI-2 (`magi_2`)

- Is for: lower-cost 1080p video with native audio from text, first and
  last frames, or references. 4 to 30 s; 1080p only; ratios 21:9 to
  9:16 (no auto); `enhance_prompt` (the model rewrites it); `seed`.
  A first frame cannot be combined with references; a last frame needs
  a first. Up to 10 images, 5 videos and 5 audio clips (2 to 30 s each,
  30 s in all). Higgsfield exclusive; the API page says "contact sales".
- Pick when: a repeatable result (seed) at 1080p. Never for: speed (the
  catalogue says slower renders) or a draft.
- Samples: 26 viewed, mean 5.6, 2.2 faults.

## MiniMax H3, Max, Hailuo

- H3: 2K only, 4 to 15 s, batch 1 to 4; first and last frame; 9 images,
  3 videos, 3 audio. H3 Max: 480p or 768p, 5 to 15 s, 12 references.
  H3 Highspeed (API USD 0.040 a second, 768p) and Lite are the cheap
  tiers. Hailuo (`minimax_hailuo`): variants minimax, fast, 2.3, 2.3
  fast; 6 or 10 s; 512, 768 or 1080; first and last frame.
- Pick when: fast iteration or natural facial emotion (Hailuo). Never
  for: references with roles beyond subject and style.
- Samples: H3 11 viewed, mean 5.7, 2.1 faults.

## FLUX 3 Video and 3.1 (`flux_3_video`)

- 5 to 20 s; 720p, 1080p, 2k, 4k; audio (speech, effects, ambience);
  first and last frame; up to 10 ordered intermediate frames; one
  source video to continue; ratios include 2:1. Edit model: first 15 s
  of one MP4, 1 credit a second. Pick when: a storyboard of ordered
  frames, or continuing a clip. Never for: long clips. Samples: 1.

## Google Veo 3.1 (`veo3_1`) and Lite

- 4, 6 or 8 s; quality basic, high, ultra; variant preview (best) or
  fast; 16:9 and 9:16 only; one start image. Lite: start and end
  frames, audio off by default. Pick when: the brief wants ultra-real
  sound and speech in a short clip. Never for: references, long clips.
  Samples: 1 viewed (a static golden-hour shot with named soundscape).

## Gemini Omni Flash 1.1 and 1.2

- Modes text, image, reference, edit; 1.2 adds `extend`. 3 to 15 s
  (3 to 10 with references or two frames); 360p to 4k; 16:9 and 9:16
  only; up to 7 images and 3 videos (edit: one source of 3 to 15 s;
  extend: one of 1 to 30 s). Also reached directly through our relay.
- Pick when: editing or extending a short clip with reference images;
  4K at 16:9 or 9:16. Never for: 1:1 or 4:3.

## Grok Video 1.5, Lite, Grok Video

- 1.5: 2 to 15 s; 480p to 1080p; start image, 7 images, one audio
  (needs an image); no ratio field. Lite: 1 to 15 s; 1080p is upscaled
  from 720p; many ratios. Grok Video: 1 to 15 s, start image, three
  ratios. Pick when: fast physics-led motion tests. Never for: delivery.
  Samples: Lite 1 viewed.

## Happy Horse Video (`happy_horse_video`)

- 3 to 15 s; 720p or 1080p; start frame only; five ratios. Budget
  text to video. Never for: references.
