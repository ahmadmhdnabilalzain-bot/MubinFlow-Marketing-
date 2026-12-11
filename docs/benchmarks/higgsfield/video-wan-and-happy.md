# Higgsfield video models: Happy Wan and Wan

Dated 2026-12-10. Same sources as `video-seedance.md`. The owner's
reference film was made with Happy Wan:
https://higgsfield.ai/s/d1NjFzX9VVY

## Happy Wan (`happy_wan`) and Happy Wan Prime (`happy_wan_prime`)

- Is for: the long, multi-shot, performance-led film in one pass; the
  anchor's model. Sound native, dialogue in several languages.
- Modes: `generate`, `video_edit`, `video_extend`.
- Inputs: 2 to 45 s (default 5); 480p, 720p (default), 1080p; audio on;
  ratios auto, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16. First frame (not with
  references), last frame alone allowed, up to 50 reference images, up
  to 10 reference videos (45 s in all; an edit takes exactly one, an
  extension continues the first), up to 10 audio clips (2 to 45 s each).
- Price: API from USD 0.050 a second (45 s from about USD 2.25 a pass);
  the plan pages list 4 free 1080p generations on every plan.
- Pick when: a sequence of six to nine shots of 30 to 45 s must hold
  one set of characters; a plan-style prompt like the anchor's.
- Never for: one short shot (a cheaper or simpler model does it);
  Arabic on screen; trusting a written ratio (the anchor asked for
  2.39:1 and got 16:9: set `aspect_ratio`).
- Samples: 15 community clips and 12 from the model page: mean 5.9 and
  5.6; 2.6 and 3.3 faults a clip, the most faults of any set: long clips
  give more places to fault. Prime: 4 viewed, mean 6.0, 3.5 faults.
- Difference between Happy Wan and Prime: the pages give none; treat
  Prime as the higher tier and prove on one shot.

## Wan 3.0 (`wan3_0`) and Prime (`wan3_0_prime`)

- Inputs: 2 to 30 s, or -1 (the model chooses; unlimited plans only);
  480p to 1080p; audio; `enable_thinking` (slower, better adherence);
  start frame (not with references), end frame, up to 10 images, 5
  videos, 5 audio clips. API from USD 0.038 (Wan 3.0) and 0.051 (Prime)
  a second.
- Pick when: text to video where no still can exist; thinking on for a
  complex prompt (our route in `best-tools.md` 3j). Never for: a client
  face without a proof clip.

## Wan 2.7 and 2.6

- 2.7: 2 to 15 s; 720p or 1080p; first and last frame, audio reference.
  2.6: 5, 10 or 15 s; one image, up to three videos, one audio.
  Stylised and experimental; open weight. Pick when: an artistic look.
  Never for: product or face fidelity.
