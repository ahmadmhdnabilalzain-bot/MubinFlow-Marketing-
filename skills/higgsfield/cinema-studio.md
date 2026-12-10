# Cinema Studio 4.0

Verified: 2026-12-10

Read this when a shot needs camera, lens, light and era control.
Endpoint `higgsfield/cinema-studio/4.0` [S27].

## What it is

One workflow: text-to-video when no media is given, reference-to-video
when any media list is non-empty. It makes a new video; edit and
extend are the separate Seedance 2.5 endpoints [S27]. Omit the
creative fields and the "director" chooses; the literal "auto" is not
accepted for the enums [S27].

## Fields [S27]

- `prompt` (required, non-blank), `duration` 4 to 30 (default 5),
  `resolution` 480p or 720p (default), `aspect_ratio` 16:9 (default),
  4:3, 1:1, 3:4, 9:16, 21:9, `generate_audio` default true.
- `image_urls` up to 30, `video_urls` up to 10, `audio_urls` up to
  10; at most 50 items in all; video and audio normalised to 30 s
  budgets each.
- Reference tokens in the prompt are one-based markers in double
  angle brackets; each must point at an attached item of the same
  type. The page text came through without the exact token form: open
  the page before using one [S27].
- `genre`: epic, drama, noir, comedy, horror, action.
- `era`: 1960s, 1980s, 1990s, 2000s, 2020s.
- `light`: silhouette, practicals, window, overhead-fall,
  contre-jour, soft-cross.
- `pacing`: chaotic, dynamic, calm, single-shot.
- `camera_model`: modern, 35mm-film, 8mm-film, dv-camcorder.
- `camera_lens`: clean-sharp, anamorphic, vintage-anamorphic,
  warm-vintage, halation-vintage.
- `camera_aperture`: f14-wide-open, f4-moderate, f11-deep-focus.
- `camera_movement`: over 30 values, among them dolly-in, dolly-out,
  dolly-zoom, tracking, handheld, drone-orbit, crane-up, whip-pan,
  rack-focus, static-shot, slow-zoom-in, bullet-time, snorricam,
  helicopter-shot.
- `color_palette`: about 49 named looks, for example `twilight-fable`,
  `oil-ochre`, `neon-rain-at-midnight`, `turquoise-mirage`,
  `mirage-at-noon`; read the page for the full enum before sending
  one [S27].
The adapter sends none of the creative fields (adapter.md).

## Craft

1. Choose at most one value in each of camera movement, lens and
   light; stacking several fights the director [judgment].
2. The 720p ceiling is for look development and social; for delivery
   at 1080p plan an upscale or use Seedance 2.5 [S27][S14].
3. Match the era to the client look: `2020s` with `modern` camera for
   product; `35mm-film` with `warm-vintage` for heritage stories.
4. For a Gulf luxury or hospitality film: `anamorphic` lens,
   `soft-cross` or `window` light, `slow-zoom-in` or `dolly-in`,
   `calm` or `single-shot` pacing [judgment].
5. Use `static-shot` when the product must stay legible; every other
   move changes edges and text.

## Failure modes

- A token pointing at the wrong media type: 422. Count from one.
- Over-direction: more than five controls set gives uneven results
  [judgment]; remove controls one at a time to find the cause.
- Audio on by default; set `generate_audio` false for silent loops.
