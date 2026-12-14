# Glow, bloom and flare: light that the lens adds

Verified: 2026-12-14

When you need X, read from the line of Y:
- A highlight that should bleed light: "Bloom".
- A light source with streaks or a ghost: "Flare".
- A screen or neon sign that must look lit: "Screens and signs".
- Which treatment for which brief: "## Choosing".

## What it is

Bright objects in a real lens scatter a little light into the dark
round them (halation on film, bloom on a sensor and a lens). A
composite that adds a bright element without it looks pasted. Glow is
the same effect used on purpose. Flare is the lens's internal reflections:
ghosts, streaks, a veil that lifts the blacks.

## Bloom

Rule: do it in scene-linear, from the part of the image above a
threshold, blurred wide, added back at a low gain. Never blur the
display image and add it: the glow then comes from midtones and the
picture goes milky (`compositing-colour-viewing.md`).
Start: threshold at 1.0 in linear (scene white); blur sigma at 1 to 4
per cent of the frame height; gain 0.2 to 0.6; one narrow glow and one
wide glow summed look more like a lens than one blur.
Depart when: the shot has no values above 1.0 (an 8-bit display-referred
source): lift the threshold to the brightest 1 to 2 per cent and keep
the gain low; or the brand look is clean and sharp (skip it).
Trap: a halo with hard edges; the blur is too small or clipped; feather
it wider. Trap: the bloom glows through an object in front of the
light; mask the glow by depth or by the matte of the foreground.
Ran here (OpenCV, a 12 px disc at value 8.0 on 0.1 grey, 512 x 288):
the thresholded energy was conserved by the blur (ratio 1.00 for sigma
4, 16 and 64), so the glow's total light is set by threshold and gain,
not by the blur size; peak after at gain 0.5 was 10.5 (sigma 4), 8.3
(sigma 16), 8.1 (sigma 64); at 100 px from the disc the value was
0.100, 0.100 and 0.105: a wide blur leaks light far from the source. Use
the least blur that looks right.

## Flare

Rule: a real flare belongs to a real light and a real lens: it moves
opposite to the light across the frame and ghosts sit on the line from
the light through the frame centre. Keep it one per light, and time its
brightness to the light's.
Start: use a licensed element or a render of a lens ghost set, one per
shot, logged (`frameworks/licensed-element-log.md`); add it with Screen
or Add, in linear; a faint veil lifts the blacks a little round the
source (`library/h5/camera-match.md` for black level).
Depart when: the brief is a clean product on white; or the camera is a
phone with a flat coating (small, few ghosts, one veil): lighter touch.
Trap: the lens-flare plug-in default: a coloured star and ring set on
every light; it reads as 2008. Trap: a flare over a face or a logo that
the client needs to read.

## Screens and signs

Rule: a lit screen or a neon tube casts light on its surroundings. Add the
glow on the screen, a soft light on nearby surfaces (a coloured light
wrap, `library/h5/relight-with-depth.md`) and, if there is a floor, a
faint reflection.
Trap: a screen replaced with a bright graphic that casts no light on the
hand holding it. Match the screen's brightness to the scene: in a dim
room a white screen is the key light.

## Choosing

- Fits bloom: night streets, neon, glass products with a bright rim, a
  flame, a candle (a Ramadan lantern shot), a sun-flare edge.
- Fits flare: a cinematic trailer; a car's headlight at a handheld
  distance; a sun over a skyline.
- Does not fit: a clean packshot, a pharmacy or a document close-up, a
  product that must show true colour in its highlights; a clinical look.
- Near alternative: a lens-effect node in the grade (Resolve's Glow, a
  Blender Glare node): quick and display-referred; fine for a social
  cut, not for a hand-off. Near alternative: shoot with a diffusion
  filter (a real Pro-Mist): true, but fixed at shooting.
- The profession's practice, not a standard.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Blender 5.3 (released 10 November 2026): compositor effects stack, playback
  caching up to 2x faster on GPU, Kuwahara up to 10x faster; Cycles Principled
  BSDF gains Dispersion, anisotropic glass roughness and an NVIDIA DLSS
  viewport denoiser [S16452].
- Fusion is the node page inside DaVinci Resolve (node tree; merge, insert,
  mask, adjust, fine-tune animation), GPU accelerated, with FBX and Alembic
  import; the page lists Resolve free and Resolve Studio 21 at $295, a page
  price read today, quote it only as that [S16451].
