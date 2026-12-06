# Studio effects, family 4: picture treatment, masks and time

Part of `s3-studio-effects.md`. 30 fps. Legend and short addresses in
the index.

Shared rules for the family:

- The studio dresses and assembles picture; it does not invent a
  product. Real footage, photographs and photoreal generated shots come
  in as sources (studio design: not goals).
- A mask or matte is a layer property with a source (shape, text,
  alpha of another layer, luminance of another layer), a mode (alpha,
  inverted alpha, luma, inverted luma) and a feather [V WP/Matte_
  (filmmaking); S AE track mattes]. Blend modes follow CSS names
  (multiply, screen, overlay, soft-light and the others) [V MDN].
- Test from frames: edge bands of a mask are compared to the analytic
  shape (distance error under 1 px at the 1080 width); every frame is
  free of unfilled pixels; two renders of the same composition hash
  equal.

## P1 `pic.mask-reveal`: a shape grows to show the picture

- Sees: a rounded rectangle, circle or custom outline opens from a
  point or a thin line to the full picture; the picture inside may
  counter-scale for a lens-like feel.
- Params: shape, origin, corner radius 0 to 50 per cent of height,
  feather 0 to 4 per cent, inner scale 110 to 100 per cent (counter
  move), direction (grow, split, iris), optional second mask for a
  frame line of 2 to 4 px.
- Time: 12 to 18 frames on (0.05, 0.7, 0.1, 1) [P Material emphasized
  decelerate]; inner scale settles in 24.
- Use: opening a shot, product reveal, location reveal. Misuse: a
  reveal on every shot; reveal edges cutting a face.
- AR: opens toward the reading start side (right in Arabic) when the
  shape is directional.
- Test: mask area vs frame follows the curve within 1 per cent.
- Seen: masks and shape layers [S AE]; mask reveals in social editors
  [K]; clip-path in the browser [K, MDN].
- OSS: yes (CSS clip-path or canvas path, SVG masks).

## P2 `pic.text-matte`: words or shapes as windows onto picture

- Sees: footage plays inside the letters of a huge word, or a shape
  is a window; the rest is a flat colour or darker picture.
- Params: matte (text or path), mode alpha/inverted, picture scale
  100 to 130 per cent with slow drift, matte word size >= 18 per cent of
  frame height, weight heavy (thin fonts lose the picture), outline
  0 to 3 px, background treatment.
- Time: whole shot; drift 0.5 px per frame; matte word in with T1.
- Use: title cards, brand statements. Misuse: thin type, busy footage
  with no contrast so the word cannot be read (checked below).
- AR: heavy Arabic faces only; use whole-word matte; check that dots
  and joins stay inside the matte.
- Test: luminance contrast between matte area and surround at least
  3 to 1 in the median; word still recognisable (OCR on the frame).
- Seen: track matte modes alpha, alpha inverted, luma, luma inverted
  [S AE]; matte as a general technique [V WP/Matte_(filmmaking)].
- OSS: yes.

## P3 `pic.cutout-in-scene`: a product placed into a scene properly

- Sees: a cut-out product sits on a surface in a plate with a contact
  shadow, a cast shadow, a faint reflection, matching colour and light.
- Params: matte (supplied or segmented), contact shadow blur 4 to 8 per
  cent of width at 35 to 55 per cent opacity, cast shadow offset 0.3 to
  0.6 x height at 15 to 30 per cent, reflection 0 to 25 per cent with
  a fade, rim light 2 to 4 px at 10 to 20 per cent, colour match of
  shadows and highlights to the plate (levels), edge defringe 0 to 2 px
  [P pack depth-and-richness numbers].
- Time: static composition, entrance by T-family or C1 push.
- Use: product on a lifestyle plate, packshot to scene, offer hero.
  Misuse: a floating product (no contact shadow), a halo at the edge,
  a drawn stand-in for a real product (not allowed).
- AR: none. 9:16: hero in the centre two thirds; shadow inside frame.
- Test: edge halo score (mean colour of a 2 px band outside the matte
  against the plate) under 6 levels; contact shadow present (luminance
  dip under the base).
- Seen: matte and keying workflows [V WP/Matte_(filmmaking)]; product
  placement in templates sold as "product promo" packs [S MK].
- OSS: segmentation models (licences vary: check); compositing yes.

## P4 `pic.speed-ramp`: time remapping with a curve

- Sees: footage speeds up or slows down inside one clip, usually a slow
  hero moment between faster travel; a hit sound lands on the change.
- Params: speed curve as keyframes of rate 10 to 400 per cent (ramps
  not steps), ramp length 6 to 15 frames, blend (nearest, frame blend,
  optical flow), hold frames 0 to 4, keep-pitch audio on or off.
- Time: ramp-in 9 frames on (0.2, 0, 0, 1); slow section 12 to 45
  frames at 15 to 50 per cent; ramp-out 6 frames; source needs the
  frames: for 25 per cent slow motion shoot at 100 frames a second or
  interpolate [V WP/Slow_motion].
- Use: action, sport, product motion, food pours. Misuse: ramps on
  every shot; interpolating 24 fps footage to 10 per cent (smear).
- Test: mapped source time vs output frame is continuous and monotone;
  no repeated or skipped frame outside the ramp; audio length equals
  the picture length.
- Seen: time remapping and speed ramps in editors [S AE/K]; slow
  motion principles [V WP/Slow_motion].
- OSS: FFmpeg `minterpolate` and `setpts` (LGPL) [K]; RIFE-style models
  carry their own licences (check).

## P5 `pic.split-grid`: tiles, columns and collage

- Sees: two to six pictures in a grid, columns or a staggered collage;
  tiles reveal in order; one tile expands to full frame.
- Params: layout (2, 3, 4, 6 tiles, ratios), gutter 8 to 24 px at 1080,
  corner radius 0 to 40 px, reveal (mask, slide, scale 104 to 100),
  stagger 2 to 4 frames, expand 15 frames.
- Time: tile in 9 to 12 frames; expand on (0.05, 0.7, 0.1, 1).
- Use: ranges, before and after, UGC walls. Misuse: over six tiles
  (nothing is read); gutters that differ between tiles.
- AR: reveal order right to left, grid mirrored. 9:16: stack, not side by
  side.
- Test: tile boxes on the layout grid within 1 px; reveal order
  matches the spec.
- Seen: grid stagger as a documented option [V GS/Staggers: grid];
  collage and split-screen in short-video editors [K].
- OSS: yes.

## P6 `pic.device-frame`: a screen inside a device, animated

- Sees: a phone or laptop frame holds a recording or a rebuilt screen;
  the device tilts a little; the screen content scrolls or taps.
- Params: device (generic phone, laptop, tablet; no brand shell),
  tilt rotateX/Y up to 12 degrees, screen content source, scroll
  curve, tap ripples 12 frames, glass reflection 0 to 12 per cent.
- Time: entrance 15 frames; scroll linear or standard; tap 6 frames.
- Use: software and app pieces; software may be motion graphics from
  first frame to last (ledger 4ac). Misuse: real-looking data of real
  people; brand device shells we have no right to.
- Test: screen content rectangle undistorted when device is flat;
  content text at least 24 px equivalent at the destination.
- Seen: device mock-up and screen-recording templates [S MK]; pack
  device-frames and interface-animation files.
- OSS: yes: CSS 3D transforms or three.js.

## P7 `pic.freeze-pop`: freeze, outline and sticker pop

- Sees: the picture freezes; the subject gets a thin white outline and
  lifts off a flat or halftone colour; a word or sticker pops beside it.
- Params: freeze frame, matte, outline 4 to 10 px, lift scale 100 to 106
  per cent, backdrop (flat, halftone dots 8 to 20 px, duotone from the
  brand palette), sticker pop (scale 92 to 100, overshoot 5 per cent
  at level 4 only).
- Time: freeze 3 frames, outline 6, lift 9, hold 30 to 60.
- Use: social hooks, youth, retail. Misuse: on serious brands (pack
  level 1 or 2); outline colours off palette.
- Test: outline width within 1 px of spec all round; backdrop colours
  within 2 levels of the palette.
- Seen: a staple of short-video editors and template packs [K, S MK].
- OSS: yes.

## P8 `pic.rhythm-cuts`: pictures cut to a grid of beats

- Sees: stills or clips change on beats with a tiny punch (scale 104 to
  100 over 6 frames) and a consistent crop logic; no two similar
  shots in a row.
- Params: beat grid (from F7), cut every 1, 2 or 4 beats, punch scale,
  alternate crop (wide, tight), max repeat of a source, hold frames
  minimum 8 (shorter reads as flicker).
- Time: cut on the beat frame minus 0 or 1; punch on (0, 0, 0, 1).
- Use: product montages, recaps, listings of properties and menu items.
  Misuse: a cut per frame-group at a rate under 8 frames for more than
  3 seconds; flash-like luminance swings.
- Test: cut frames equal beat frames within 1; luminance flash check.
- Seen: beat-synced edits in short-video editors [K]; the packs'
  rhythm-by-format.
- OSS: yes.
