# Looks catalogue: named looks with numbers, glow, halation and grain

Verified: 2026-12-14

When you need X, read from the line of Y:
- A named look as a recipe with numbers: "The looks".
- Halation and glow, and how strong: "Glow and halation".
- Film grain and how much: "Grain".
- Which look fits which brief and which breaks it: "Choosing".

## When to use

Use when a brief names a look in words (cinematic, warm, gritty, clean,
filmic) and the grade needs a starting recipe with numbers, proved on
the real frame. Sector starting looks are `../../frameworks/looks-by-
sector.md`; building from a brief is `../../playbooks/build-a-look.md`.
A look is never applied before balance, skin and brand colour are
settled (`../../playbooks/match-shots.md`).

## The looks

All values were run here with FFmpeg 6.1.1 on neutral grey patches
(26, 76, 128, 178, 230 of 255) and read back; settings are FFmpeg's
`colorbalance` shadows (s), midtones (m) and highlights (h).

- Teal and orange. Light, cool shadows with warm mid tones and
  highlights. `colorbalance=rs=-0.05:gs=0.01:bs=0.02:rm=0.03:bm=-0.03:
  rh=0.06:bh=-0.06`. Result: shadow grey 26 becomes (17, 28, 30), hue
  189 degrees (teal), saturation 43; mid grey 128 becomes (139, 128,
  117), hue 30, saturation 16; highlight grey 230 becomes (241, 230,
  219). Warning from the same run: a "light" setting of -0.10 red and
  +0.10 blue in the shadows gave grey 26 as (8, 26, 44), hue 210 and
  82% saturation: a deep blue, not teal. Shadows move far with small
  numbers; start at 0.05 and read the vectorscope. Risk: warm highlights
  push skin orange (`../../frameworks/skin-tone-range.md`); mask skin.
- Bleach bypass. Reduced saturation with higher contrast and visible
  grain, historically from skipping the bleach step in the lab and best
  with about one stop of underexposure [S7024]. Digital recipe: overlay
  the picture's own luma over itself, 50% to 100%. Run here (overlay
  at 50%, HSV saturation before to after): sand 0.41 to 0.35, sky
  0.59 to 0.57, skin 0.44 to 0.42; at 100%: sand 0.29, skin 0.40. It
  cuts the already low-saturation tones most and leaves saturated
  blues and greens: not a global desaturate. Add a contrast curve
  (a 10% S-curve) and grain to finish. Risk: brand colour dulls;
  not for food, beauty or a clinic.
- Faded or matte. Lifted blacks and a softened top. Lift the black
  point to 4 to 8% of the scale (code 10 to 20 of 255), pull whites to
  93 to 96%, reduce saturation 10 to 15% [judgment]. Risk: shadow noise
  and banding; work in 10-bit; keep legal levels (`delivery-limits.md`).
  Fits fashion and lifestyle; not suited to a product that sells on
  clean white.
- Warm hospitality. A warmer mid tone and softer contrast. Shift mid
  tones 20 to 40 mired warmer (5600 K to 4800 K is 29 mired) with a 5%
  desaturation in the greens [judgment]. Fits dining and hotels; trap:
  warm skin goes orange.
- Clean commercial. Neutral whites, accurate brand colour, mild S-curve
  (+0.05 contrast), skin on its line. The default for retail, health
  and e-commerce; the look people notice least.
- High-key beauty. Mid tones lifted 0.2 to 0.4 stop, soft top shoulder,
  no tint, skin saturation held at its band. Fits clinics and salons
  (`../../examples/grade-pass-sahaab.md`); not suited where "real
  texture" is the promise.
- Film-like. A gentle toe, a rolled shoulder, slightly warm highlights,
  grain and a trace of halation. Do not name a film stock the recipe
  has not measured: no stock data sheet was read for this file, so a
  "Kodak look" claim is [unverified].

## Glow and halation

Halation is the red halo around the brightest elements of film, where
light is too strong for the film's backing to absorb fully; digital
footage has none unless it is added in post [S7025]. The recipe:

    [0:v]split[a][b];[b]lutrgb=r='if(gt(val,200),val,0)':g=0:b=0,
    gblur=sigma=14[h];[a][h]blend=all_mode=screen:all_opacity=0.6[o]

(select highlights above 200 of 255 in the red channel only, blur
them, screen-blend at 60%). Run here on a 256-pixel frame with a white
disc of 20 px radius on a (20, 20, 24) ground: the red value at the
disc edge rose from 20 to 69, then 49 at 5 px, 30 at 15 px, 22 at 30
px and 20 at 60 px; green and blue did not change. A usable halo for a
film look therefore lives within about 30 px at HD, red-orange, and
lasts only around highlights over about 80% of the scale.

Rules [judgment]: strength 20 to 40% for beauty and food, 40 to 60%
for a gritty night street; sigma 8 to 20 px at 1080p; never on skin
highlights; never on brand-logo whites.

Glow (a white halo, all channels) is the same without the red-only
step; use it for dream looks and hot-light mood, 15 to 30%.

## Grain

Recipe: `noise=alls=12:allf=t+u` (temporal and uniform noise
across all planes) [S7013]. Run here on a flat grey of code 20 to 24:
the standard deviation went from 0 to 3.37 levels. A visible 35 mm
style grain on delivery is roughly 2 to 4 levels of deviation in the
mids at HD [judgment]. Rules: add grain last, after every scale and
before the final encode; add it before the platform's compression
sees the file, since compression smooths fine noise (most social
platforms re-encode, `../../frameworks/platform-re-encoding.md`).
Trap: grain on a 4:2:0 file crushed to 3 Mbps turns to blocking;
check the final file, not the master.

## Choosing

- A brand-colour-critical retail or food film: clean commercial, with
  at most a mild warm; no bleach bypass, no teal split.
- An action or crime-style spot (a car at night in Dubai): teal and
  orange or bleach bypass at 50%, with skin masked and brand colour
  proved.
- A heritage or documentary film (old souq, craft): film-like with
  halation and grain at the low end; match to real place
  (`../../playbooks/grade-to-the-real-place.md`).
- A beauty or clinic film: high-key beauty or clean; never faded, never
  grain over skin.
- Generated clips of inconsistent colour: grade to a neutral first,
  then add the look as one global node (`../../playbooks/grade-
  generated-footage.md`).
- Not suited: a look chosen from a thumbnail; stacking two looks; a
  look that changes a brand colour beyond its tolerance.
