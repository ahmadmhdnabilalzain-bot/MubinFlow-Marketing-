# Flux 3.1 Image (Black Forest Labs): the maker's guide and fal

Read 2026-12-22 for people in pictures (4zi, 4zm). Own words only.

Sources:
- fal, text to image:
  https://fal.ai/models/blackforestlabs/flux-3.1/text-to-image
- fal, edit:
  https://fal.ai/models/blackforestlabs/flux-3.1/edit-image
- BFL prompting guide (FLUX 3 Image):
  https://docs.bfl.ai/guides/prompting_summary.md
  and its pages prompting_unified_building.md and
  prompting_unified_style.md

## Writing

- Describe the finished picture: subject, setting, light, framing, then
  the details that matter. Put first what matters most.
- Name the medium early (a film still, a photograph), the camera or film
  stock and lens, then what that look does to the picture (grain, cast,
  focus).
- Name the light source and say what the light does.
- Say what is there, not what is not: there is no negative prompt.
- Refer to inputs by position: "image 1", "image 2"; say what each is for.
- To keep a framing close, put the subject and its framing before the
  surroundings.

## Fields on fal

Text and edit endpoints; up to 10 reference pictures; 1k, 2k or 4k;
aspect ratios 21:9 to 1:2; prompt expansion off by default; USD 0.03,
0.06 and 0.28 a picture at 1k, 2k and 4k. No fast mode is used.
