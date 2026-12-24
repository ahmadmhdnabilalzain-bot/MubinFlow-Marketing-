# Format and look

Read to set the sensor and delivery shape, aspect ratio, frame rate,
shutter angle, resolution and colour for a film once, before shots are
planned. Lens and movement:
[camera-and-lens-language.md](camera-and-lens-language.md). Light:
[light-design.md](light-design.md). Sizes per platform:
`frameworks/durations-and-versions.md` and the `platform-specs` pack.

Citations [S-p1-12] to [S-p1-18] are listed at the end. Judgement is
marked [judgment].

## The decision, in order

1. Destination: cinema, television, a feed, a screen on a wall.
2. Aspect ratio, from the destination.
3. Frame rate and shutter, from the motion you want.
4. Resolution and codec, from the finish and the master.
5. Colour space and look, written once for the whole film.
Done when the plan has one line each for: ratio, frame rate, shutter
angle, resolution, colour space, grade, and the delivery crops.

## Aspect ratios and where they live

- 1.37:1 (Academy ratio): the classic sound-era square; period and
  intimacy; pillarboxed on a 16:9 screen. [S-p1-12]
- 4:3 (1.33:1): archive, early television; a deliberate retro frame.
- 1:1: square feed posts; safe on every grid.
- 4:5 (0.8:1): the tallest feed portrait on Instagram; takes the
  most screen on a phone feed. [S-p1-17]
- 9:16 (0.5625:1): Reels, Stories, TikTok and Shorts; 1080 x 1920.
  [S-p1-17]
- 16:9 (1.78:1): television, YouTube, web; 1920 x 1080 or 3840 x
  2160. [S-p1-13] Our films are 1920 wide at most (5ay); the larger
  sizes here and in the two containers below are reference only.
- 1.85:1 (cinema "flat"): comedy, drama, most cinema features; 3996 x
  2160 in a DCI 4K container. [S-p1-14]
- 2.39:1 (cinema "scope"): epic scale, landscape, a cinematic trailer;
  4096 x 1716 in a DCI 4K container. [S-p1-14]
- 2.76:1 (Ultra Panavision 70): the widest; a reserved event look.
- 1.43:1 (IMAX 15/70) and IMAX digital 1.90:1: the tall IMAX frame;
  scenes shot for it are marked in the plan. [S-p1-15]

Choose the ratio from the content: a horizon, a convoy or a row of
people wants 2.39:1; a face or a tall subject wants 1.85:1 or 4:5;
a vertical-first campaign is shot 9:16 and not cropped from wide.
[judgment]

Protect the crops. Shoot a 16:9 master with the action in the middle
third if a 9:16 cut will be made from it. The middle 9:16 crop is
height x 9/16 wide: from 3840 x 2160 it is 1215 x 2160, which holds
1080 x 1920 with room to reframe (a downscale of 0.89, no softness);
from 1920 x 1080 it is 608 x 1080, which needs a 1.78x upscale to fill
1080 x 1920 and will be soft. Say so, and shoot vertical if 9:16 is the
hero. (An earlier version of this file said the 4K crop needed an
upscale; the arithmetic above, checked 2026-12-14, shows it does not.)
[judgment]

## Frame rate and what it says

- 24 fps (23.976 in practice for television): the cinema look;
  motion blur, a slightly dreamlike motion; the default for any film.
  [S-p1-16]
- 25 fps: the PAL television rate in the UAE. [S-p1-16] We make no
  broadcast master; use 25 only where a station's own sheet asks.
  Our films run at 24 (cinematic) or 30 to 60 (all other movement).
- 30 fps (29.97): social and live; a plainer, news-like motion.
- 48 fps: the high frame rate trialled for features; it reads as
  video, so it needs a reason. [judgment]
- 50 and 60 fps: sport, game and a smooth-motion look; the base for
  a 2x or 2.5x slow motion at 24 fps.
- 120 fps and over: slow motion. At 24 fps playback a 120 fps clip
  plays 5 times slower, so a 2-second action takes 10 seconds.
  The shot must be planned for it (more light, shorter exposure).
- Rule: one frame rate for the whole film; only slow-motion clips
  differ. Mixing 24 and 30 in one timeline causes judder.
  [judgment]

Generated video: the models output at a fixed rate (commonly 24 fps
in the cinema recipes); conform to the master on export. See
`model-facts.md` in `generation-specialist` for each model's rate.

## Shutter angle

Exposure time = (shutter angle / 360) / frame rate. [S-p1-16]

- 180 degrees (1/48 s at 24 fps): the natural look; the default.
- 90 degrees (1/96 s): crisper motion, a slight strobing; action,
  rain, running; used for combat in historical epics. [S-p1-16]
- 45 degrees (1/192 s): very crisp, staccato; the war-film look.
  [S-p1-16][judgment]
- 270 to 360 degrees: smeared, dreamy; low light, a ghostly effect.
- Under artificial light at 50 Hz mains (the UAE), use an exposure
  that is a whole multiple of 1/100 s (1/50, 1/100) to avoid flicker
  banding; at 24 fps that is 172.8 degrees (1/50 s). Check test
  footage under any LED wall. [S-p1-16][judgment]
- Generated clips carry a baked-in shutter look; ask for it in
  words ("natural motion blur" or "crisp, sharp motion, no blur")
  and check the first attempt.

## Resolution, codec and the master

- HD 1920 x 1080; UHD 3840 x 2160; DCI 2K 2048 x 1080; DCI 4K
  4096 x 2160. [S-p1-14]
- A master is one file, made once, from which every delivery is
  derived. Master at the highest resolution and the lowest compression
  the budget allows (ProRes 422 HQ or 4444 for cinema and TV).
  [judgment]
- Social uploads are H.264 or H.265 at 1080 x 1920 with a bitrate the
  platform accepts (`platform-specs` pack); never upload the master.
- Pixel-peeping: a generated clip is 720p to 1080p on most families;
  an upscale to 4K adds pixels, not detail. We use no generation
  upscaler and make nothing past 1080p; 720p is enlarged by a plain
  resize (4pa, 5ay).
- Bit depth: 10 bit for any shot that will be graded hard;
  8 bit bands in skies and gradients.

## Colour, grade and look

- Colour space: Rec. 709 for television and web; Rec. 2020 or P3 for
  HDR and cinema (P3 D65 or DCI-P3). [S-p1-18]
- Log capture (ARRI LogC, Sony S-Log3) holds about 14 stops and is
  graded to the look; a generated clip arrives baked at Rec. 709 and
  has little room: grade lightly.
- Look is set once: contrast, saturation, tint of shadows and
  highlights, grain, bloom, halation, a lookup table. Write it as
  six sentences in the plan, and give the colourist (`colourist`) the
  reference frames. [judgment]
- Grain: fine grain gives warmth and hides model smoothness; apply
  it at the end to every shot, including inserts, so the film matches.
- The same look across generated shots: put the look words in every
  prompt and fix the rest in the grade (see `film-lessons.md`).
- Skin: protect it in the grade; the UAE audience spans very fair to
  very deep skin; keep it natural and avoid orange casts. [judgment]

## Shutter and flicker, computed 2026-12-14

Pulse-period rule and PWM fixtures: [flicker-and-tlci.md](flicker-and-tlci.md);
camera ceilings: [camera-specs-and-flicker.md](camera-specs-and-flicker.md).
Frame-rate and timebase sums:
[frame-rate-arithmetic.md](frame-rate-arithmetic.md).

Exposure time = (angle / 360) / frame rate. Under 50 Hz mains the light
pulses at 100 Hz, so a flicker-free exposure is a whole multiple of
1/100 s.

- 24 fps: 180 degrees = 1/48 s, which beats against 1/100 s and can
  band under LED or fluorescent light; 172.8 degrees = 1/50 s is flicker
  safe; 86.4 degrees = 1/100 s is also safe, and crisper.
- 25 fps: 180 degrees = 1/50 s, safe on a 50 Hz grid with no change.
  This is a quiet reason to shoot 25 fps for a UAE broadcast job.
- 30 fps: 180 degrees = 1/60 s, which bands under 50 Hz light; the
  safe angles are 108 degrees (1/100 s) or 216 degrees (1/50 s).
  Check: (1/100) x 30 x 360 = 108.
- A phone's auto exposure picks its own time; lock it, and test.

Not run on a camera: a test on the kit and the venue's light is the
check; the arithmetic only tells you where to look. [judgment]

## Choosing

- **2.39:1 at 24 fps, 172.8 degrees** fits a cinema trailer or a
  landscape and luxury hero shot under controlled light. It does not
  fit a vertical-first campaign or a bright LED-wall scene.
- **16:9 at 25 fps** fits only a file whose station sheet asks for it
  (YouTube takes 24 or 30) and a
  50 Hz location. It does not fit a film that will be conformed to a
  30 fps destination without a plan: judder.
- **9:16 shot vertical at 30 fps** fits a social-only job. It does not
  fit a job that also needs a cinema or TV master: shoot wide and
  protect the crop, accepting a softer vertical.
- **4K capture** of live footage fits a job that will be reframed; the
  export stays 1080p or 720p (5ay). It does not fit a 1080 x 1920
  social job with no reframe.

## Looks by brief

- Luxury or fragrance: 2.39:1 or 1.85:1, 24 fps, 180 degrees,
  modern spherical or anamorphic, low-key 4:1 to 8:1, a cool-warm
  grade, fine grain, a slow locked or dolly move.
- Food and hospitality: 16:9 or 4:5, 24 or 30 fps, a Cooke-type
  character lens, a 2:1 warm soft light, saturated reds and golds,
  a macro insert.
- Interiors and architecture: 16:9, 24 fps, a 21 to 27 mm lens
  held at one height, a symmetrical frame, bright daylight, a neutral
  grade, verticals kept straight.
- Retail and social: 9:16 or 4:5, 30 fps, a 35 mm look, a flat,
  clean light, bright and saturated, a handheld or locked feel.
- Government or health: 16:9, 30 fps, a modern spherical lens,
  5,000 K light at 2:1, a neutral grade, no handheld shake.

## Words a video model obeys

- Format: "wide cinematic 2.39:1 frame" steers composition only; set
  the real aspect ratio in the tool's setting, not the prompt.
- Look: "shot on 35 mm film, fine grain, soft highlight halation,
  natural colour, motion blur of a 180 degree shutter".
- Frame rate: in the setting if the tool has one; otherwise conform.
- Grade: "muted warm palette, deep teal shadows, soft contrast".
- Do not write a codec, bit depth or a camera model; the model
  ignores them. Name them in the plan for the finish team.

## When the standard move is wrong

- 24 fps for an LED-wall or screen-heavy scene: the screen flickers;
  match the refresh or shoot the screen apart and composite.
- 2.39:1 for a vertical-first campaign: a vertical crop keeps under
  a quarter of the picture; shoot 9:16.
- Shooting 4K for a social-only job that is delivered at 1080 x 1920:
  extra cost with no gain; shoot 4K only if you reframe.

## What to check first when a look will not match

1. Frame rate or shutter differs between shots: conform and re-time.
2. One shot is sharper or noisier: apply the grain and a gentle blur
   to the others, or regenerate the odd one.
3. Colour drift: the grade, not the prompt, fixes it; build a LUT.
4. A soft delivery: the crop or the upscale; check which first.

## Sources used in this file

- [S-p1-12] Academy ratio 1.37:1: AMPAS technical history.
- [S-p1-13] ITU-R BT.709 and BT.2020: television formats.
- [S-p1-14] DCI Digital Cinema System Specification: containers
  (2K 2048 x 1080, 4K 4096 x 2160; flat 1.85 and scope 2.39).
- [S-p1-15] IMAX formats: 15/70 at 1.43:1 and digital at 1.90:1.
- [S-p1-16] Frame rate and shutter angle: the ASC manual and ARRI
  documentation on shutter angle and exposure time.
- [S-p1-17] Meta and TikTok help centres: feed and vertical sizes
  (cross-check with the `platform-specs` pack).
- [S-p1-18] SMPTE and DCI colour: P3 and Rec. 2020 definitions.
