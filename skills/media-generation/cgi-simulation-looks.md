# Liquids, fabric, smoke and particles: how they read as real

Verified: 2026-12-21

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when a shot needs something that flows, billows, falls or
sparkles. Rules carry ids (S1, S2 ...). The finishing engine runs no
simulation: these looks come from film models (image to video), from
plates joined in the edit, or from the studio's own code layers for
web and motion graphics. The gaps are listed in cgi-vfx-review-bar.md.

## The shared truth of simulations

A simulation reads as real because of **scale, speed and breakup**
[S18106][S18107]. Water drops 3 mm wide fall as fast as they fall;
film them at normal speed and they look small and quick; slow them
down and they look big and heavy.

1. **S1.** Decide the scale first: a drop, a pour, a wave, a cloud.
   Say it in the prompt in plain words: "a thin stream of coffee,
   about as wide as a pencil".
2. **S2.** Slow motion is a statement of scale, not a style. Small
   things (a pour, a splash, dust, sparks) look right at half to a
   quarter speed. Large things (smoke from a building, cloth in wind)
   look right near normal speed. Where a model cannot slow its own
   output, ask for "slow motion" and keep the shot short.
3. **S3.** Breakup: real liquid forms a sheet, then ligaments, then
   drops. Real smoke curls and thins at its edges. A smooth tube or a
   hard-edged cloud reads as CG. Ask for "thin edges breaking into
   small droplets" or "soft edges that thin out".
4. **S4.** Gravity and wind are one direction each. Nothing added to
   the shot may fall, drift or blow against the plate's own.
5. **S5.** Interaction is half the effect: liquid meets a surface and
   spreads, ripples, rebounds; smoke meets a glass and bends round it;
   cloth meets a body and folds. Ask for the contact (M9).

## Liquids

6. **S6. Pour.** A steady stream, one clear start and end, a settling
   surface. Ask for a "steady thin stream", the cup filling, small
   ripples, a rising level. Coffee, tea, oil, honey and water have
   different weight: say which (honey falls slow and thick, water fast
   and thin).
7. **S7. Splash.** One event, one moment: a drop on a surface, a fruit
   into water, a cube into a glass. Frame it tight and short (two to
   three seconds). Wide, long splashes break up in a film model.
8. **S8. Ripples and surface.** Concentric rings from one point, fading
   outward. Colour of the liquid follows its depth: darker in the
   middle, lighter at the rim.
9. **S9. Condensation and drips.** Beads on a cold glass or bottle. The
   cheapest believable liquid effect: it needs no motion, only beads
   and one slow drip.
10. **S10. Liquid in a vessel.** The level tilts with the vessel and
    comes back; bubbles rise; the surface wobbles once.
11. **S11.** Colour and clarity: say whether the liquid is clear,
    milky or dark and what lights it from behind. Back lighting
    makes liquid glow; front lighting makes it look like paint.

## Smoke, steam and mist

12. **S12. Steam from a hot drink or dish.** Thin, rising, bending
    slightly in the room air, brightest against a dark ground. One
    plate, joined in the edit with a screen or lighten blend
    (compositing-basics.md). Do not ask a model to add steam to a
    cold drink that the brief says is iced.
13. **S13. Smoke and incense (bukhoor).** Slow, low-contrast ribbons, a
    gentle swirl, soft edges. Dark ground, a back light. Treat it as
    a texture over the scene, not a main subject.
14. **S14. Mist and haze.** Depth cue: farther things are lighter and
    bluer. For a skyline or a long view, a thin haze layer makes
    distance. A dust haze is a natural Gulf atmosphere; keep it
    subtle.
15. **S15.** Smoke scales with the room: a candle's smoke is a thin
    thread, a grill's is a column. Say which.

## Fabric and cloth

16. **S16. Cloth in air.** A curtain, a scarf, an abaya, a flag. Its
    motion is a slow wave that travels along the cloth; the hem
    leads, the top follows. Ask for one gentle breeze, one direction.
17. **S17. Weight.** Silk is light, floats and ripples; cotton folds
    and falls; denim barely moves. Name the fabric and its weight.
18. **S18. Folds and drape.** Folds start at pinned points and fall
    with gravity. A model's cloth that folds against gravity or
    clips through the body reads wrong at once.
19. **S19. Pattern and print.** Stripes, embroidery and prints on moving
    cloth stretch and move. A model may melt a fine pattern: for a
    pattern that matters (a brand print, embroidery, lettering),
    animate a plain version and composite the real texture, or keep the
    cloth still.
20. **S20. Do not ask** a film model to make a person's body move the
    clothing without a clear reference; faces and hands on moving cloth
    drift. Show the garment on a stand, hanger or flat, or keep the
    person static.

## Particles and sparkle

21. **S21. Count and size.** A few large, soft, slow particles read as
    luxury; a swarm of small fast ones reads as noise and flickers in
    a film model. Say "a few", "slow", "soft".
22. **S22. Depth.** Particles at three depths: some large and out of
    focus in front, some sharp near the product, some small behind.
    Size and blur give depth; speed gives scale.
23. **S23. Motion law.** Each particle drifts with a small random
    wander plus one slow common direction. A single straight path
    for all of them looks mechanical.
24. **S24. Light interaction.** Particles in a light beam glow; out of
    it they vanish. They pick up the colour of the light.
25. **S25. Happy Wan caution.** The maker's page names liquid and dust
    particles as a source of flicker. Keep the shot short, ask for fewer
    particles, or take the particles from a separate plate made by
    another route (code layer or an overlay plate in the edit).
26. **S26. Sparks and confetti.** Short bursts of one to two seconds;
    they have a clear start and an end. Never held across a cut.

## Routes that fit

- **Pour or splash on a client product**. First route: Image to video from the
  real still; Notes: Check label (P24).
- **Steam, smoke**. First route: One plate, screened over; Notes: Light must
  match.
- **Particles around a product**. First route: Code layer or overlay plate;
  Notes: A few, soft.
- **Fabric on a stand**. First route: Image to video from a still of the
  fabric; Notes: One gentle breeze.
- **Liquid on a web page or story**. First route: Studio code layer (shaders
  and liquify); Notes: Reduced-motion still.
- **Distant haze, depth**. First route: Composited gradient; Notes: Subtle.

## Prompt patterns

**Muse Video 2.0 or Happy Wan, a pour (image to video).**

> Shot 1: the cup stays fixed on the counter. A thin steady stream of
> coffee, about as wide as a pencil, pours from above into the cup,
> small ripples spread, the level rises slowly. Locked camera, slow
> motion, one gentle highlight on the stream. No other movement. Keep
> the cup and its pattern exactly as in the first frame.

**Steam plate (Nano Banana 3, a still to be screened over).**

> A plain near-black ground, a few thin ribbons of white steam rising
> and curling gently, soft edges that thin out, nothing else in the
> frame. No text.

**Fabric (Muse Video 2.0).**

> Shot 1: a plain cream silk scarf hangs from a rail. One gentle
> breeze from the left makes a slow wave travel along the scarf from
> the hem upward. Locked camera, soft window light. The scarf's colour
> and the rail stay the same.

Add one line to each: the exclusions (no subtitles, no logo, no
flicker) and, for a real product, "same shape and label as the first
frame".

## Common faults and the fix

- **Liquid looks like plastic**. What a reviewer sees: Smooth tube, no
  breakup; Fix: Ask for thin edges, droplets (S3).
- **Too fast, too small**. What a reviewer sees: Splash looks like spray; Fix:
  Slow motion, tighter frame (S2).
- **Flicker in particles**. What a reviewer sees: Brightness jumps frame to
  frame; Fix: Fewer, softer, or a separate plate (S25).
- **Steam on iced drink**. What a reviewer sees: Wrong physics; Fix: Remove;
  use condensation (S9).
- **Smoke too sharp**. What a reviewer sees: Hard cloud edges; Fix: Soft
  edges, low contrast (S13).
- **Cloth melts a print**. What a reviewer sees: Pattern warps; Fix: Plain
  cloth plus composited print (S19).
- **Particles in a line**. What a reviewer sees: One straight path; Fix:
  Wander plus one drift (S23).
- **Everything at once**. What a reviewer sees: Pour and steam and petals;
  Fix: One effect (M6).

## Checks a reviewer applies

- **S27.** Brightness of the effect region is steady between
  neighbouring frames, apart from planned moves (frame difference
  of the region; a spike marks flicker).
- **S28.** The effect has a start, a middle and an end inside the shot
  (sampled frames).
- **S29.** Direction of gravity, wind and light agrees with the plate
  (frames, the viewer's report where given).
- **S30.** Contact is visible: ripples, shadow, displaced surface
  (frames).
- **S31.** Product pixels are unchanged beside the effect (P23 to P24).
- **S32.** Where the brief says reduced motion for the web, a still
  exists (motion-design: reduced-motion-and-lottie-weight.md).

## Sources

Fluid animation overview [S18106]; cloth modelling overview [S18107];
Happy Wan fault note in packages/media-gen (prompt dialect). Lines in
sources.md.
