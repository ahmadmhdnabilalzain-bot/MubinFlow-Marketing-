# CGI and visual effects: the method

Verified: 2026-12-21

Read before planning any shot that shows something that was never
filmed: a product made to float, a liquid, smoke, cloth in motion, a
building that is not built yet, a room made larger. Each rule has an
id (M1, M2 ...) so a plan can name the lines it used. The other
files: cgi-product-shots.md, cgi-simulation-looks.md,
cgi-compositing-and-plates.md, cgi-vfx-review-bar.md,
cgi-vfx-uae-briefs.md. Compositing maths, keying and tracking already
live in the motion-design pack (compositing-basics.md, keying-and-
roto.md, tracking-and-repair.md): this pack points there and does not
repeat them.

## What the craft is

An effect is believed when four things agree: the light on it, the
camera that sees it, its weight and scale, and the grain and blur of
the picture around it. A senior practitioner spends the time on those
four, not on how impressive the element is [S18101][S18102]. Everything below
is a way to make them agree, or to leave the effect out when they
cannot.

## The ladder: choose the cheapest route that reads as real

1. **M1.** Real photograph of the client's thing, moved by the edit:
   push-in, parallax from depth, light sweep. Cheapest, always true to
   the product. Use first.
2. **M2.** Real photograph, animated by a film model (image to video)
   for a small move: steam, a curtain, a pour. Product shape must hold;
   check it (product-fidelity.md).
3. **M3.** Layered: the product plate plus separately made elements
   (smoke, particles, light) joined in the edit with blend modes and
   masks. More control, more steps; the plates must share light and
   grain (cgi-compositing-and-plates.md).
4. **M4.** Built: a made scene (3D or code) renders the product or
   place. Use only where routes 1 to 3 cannot show what the brief
   needs, and say why in the plan. The model is supplied, scanned or
   generated, never shapes drawn in code. How: `generation-specialist`,
   `playbooks/blender-scene-then-render.md`.
5. **M5.** Fully generated: mood plates and atmosphere with no product
   in them, each from a prepared first picture, never from text alone.
   Never for the thing sold.

Decide the route per shot, not per film. A 15-second spot is often M1
for the hero, M3 for one flourish, and M5 for the opening mood.

## Five questions before a shot is written

6. **M6.** What is the one effect in this shot? A shot carries one
   effect; two at once (liquid and smoke and flying petals) double the
   faults and halve the time each is on screen.
7. **M7.** What light is in the plate, and where from? Name direction,
   hardness and colour in words; every added element uses the same.
8. **M8.** What is the scale? A splash of a few millilitres looks like
   a splash at the right slow speed and a fountain at the wrong one
   (cgi-simulation-looks.md, scale and speed).
9. **M9.** What touches what? Anything added needs a contact: a shadow,
   a reflection, a ripple, a displaced surface. No contact, no weight.
10. **M10.** How long is it on screen? An effect that is only fine for
    one second is placed for one second; it is not held for five.

## Truth of the product

11. **M11.** The sold thing is never regenerated where a route that
    keeps its pixels exists. Label text, logo, stitching, engraving and
    stone setting are checked against the client's own picture after
    every generated step (product-fidelity.md).
12. **M12.** An effect adds atmosphere around the product; it does not
    change what the product is, does, or promises. Steam does not
    promise a temperature; a glow does not promise a result.
13. **M13.** No fabricated proof: no invented "before and after" of a
    body, skin or teeth, no made-up measurement, no impossible
    performance. Where the brief asks for it, hold the piece and say
    which line it breaks.
14. **M14.** A place or building that is not yet built is shown as an
    impression and labelled in the frame or caption as one. Where the
    client's own plans and renders exist, start from them.

## Camera and grain, the quiet half

15. **M15.** One camera language per film: if the plate is handheld,
    the added element moves with the same small shake; if the plate is
    locked off, nothing added shakes. Mixed languages read as fake at
    once [S18102].
16. **M16.** Motion blur follows the frame rate. At 24 frames a second
    (cinematic) or 30 to 60 (all other movement) the usual shutter is
    about half the frame time (a 180 degree shutter); a fast added
    element with no blur looks pasted on, one with too much looks
    smeared [S18103].
17. **M17.** Match the grain and softness of the plate. A clean,
    sharp CG element on a softer, noisier plate shows its edge.
    Soften and add the plate's noise to the element, not the reverse.
18. **M18.** Lens behaviour counts: a shallow-focus plate puts distant
    elements out of focus; bloom on bright highlights belongs to the
    plate and the element alike.

## Pacing

19. **M19.** Reveal the effect in the first moment it is fine, hold it
    no longer than it holds up, cut away on the beat. A cut hides
    the join; a long held look finds it.
20. **M20.** Plan a cut-away safety: every effect shot has a plain shot
    (the real product, still) that can replace it without changing the
    story. If the effect fails twice, the plain shot goes in
    (second-attempt.md, fallbacks.md).

## Per-model rules that follow from the above

21. **M21.** Nano Banana 3 makes the still plates: the clean plate, the
    product on a surface, the empty room, the lit set. One picture, one
    job; ask for the light in words (cgi-product-shots.md).
22. **M22.** Muse Video 2.0 and Happy Wan make the motion. Ask for a
    small, continuous move; keep the effect to one thing; name the
    camera as locked or slow (video-from-image.md). Happy Wan is
    known to flicker liquid and dust particles: shorten the shot or
    ask for fewer particles (cgi-simulation-looks.md).
23. **M23.** The edit, title, sound and finish steps join and finish
    the effect; they do not rescue a broken one. A flicker, a melted
    label or a floating product is regenerated or replaced, never
    graded away.

## Where each kind of effect is made

| Need | First route | Second route |
|---|---|---|
| Product beauty move | M1 or M2 | M3 with light sweep |
| Pour, splash, ripple | M2 from a still | M3 with a plain liquid plate |
| Steam, smoke, dust | M3, one plate screened over | M2 from a still |
| Cloth in air | M2 from a still of the cloth | M3, cloth plate behind product |
| Sparkle, particles | M3, a small count, in the edit | M2 with few particles |
| Empty plot to skyline | Still extended, then M1 | M2 slow push-in |
| Room made larger | Still extended (Nano Banana 3) | none: show real room |
| Object removed | Clean plate, then M1 | regenerate the still |
| Interface on a phone | Client's screen capture | none: never rebuilt |

## Evidence the agent cites

An agent cannot watch a clip. It judges from code measures (frame
difference scores among them) and the watching note where one is given,
never from frames of a video (4ox)
(judging.md). Each rule in cgi-vfx-review-bar.md names which of
those it reads. Where none is available the answer is "cannot
judge", never "looks fine".

## Sources

Visual effects overview [S18101]; match moving overview [S18102];
motion blur overview [S18103]; digital compositing overview [S18104].
Full lines in sources.md.
