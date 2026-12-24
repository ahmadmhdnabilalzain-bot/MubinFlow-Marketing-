# Playbook: glass, caustics and the hero finish

Verified: 2026-12-11

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## When to use

A real bottle, flacon, glass or jewel is set into a generated or filmed
plate for a commercial hero shot (perfume, water, oud, a watch under a
crystal). Read after [put a product in a scene](
put-a-product-in-a-scene.md) and [light, shadow, reflection](
../frameworks/light-shadow-reflection.md). This playbook adds what
glass, liquid and a finish for a commercial house demand.

## Rules that decide the job

1. The bottle comes only from the supplied photographs. A model or a
   3D stand-in is never shown as the bottle, and the liquid is not
   simulated: it is the real liquid in the real bottle or it is not
   shown moving ([product truth](
   ../frameworks/product-truth-and-honest-edits.md)).
2. Glass and liquid are not keyed. A key from a white sweep carries
   the sweep through the glass. Glass bends what is behind it (glass
   index about 1.5, water 1.33 [S53]), so the picture seen through the
   bottle must come from the lobby it stands in. Ask for the bottle
   photographed in a setup that matches the plate.
3. Every reflection and caustic has a light in the plate, or implied by
   it, behind it. No light, no effect.
4. The cap is a brand colour: it changes by light, never by hue.

## Step 1: ask for the right photographs

Match the plate's setup: window position (a window at the left is at
the 9 to 10 o'clock side of the product), black cards beside the
bottle to define its edges, camera height as the plate's, same
distance. Pick the supplied photograph whose camera angle is within
10 degrees of the plate's; with a plate at 8 degrees above, the 10
degree photograph is 2 degrees off and passes, the 0 degree one is 8
off and is a second choice. If none passes, ask the client for a new
photograph,
not a key.

## Step 2: track and scale together

A push-in of 4 per cent over 6 seconds at 24 fps is 144 frames. The
bottle, its shadow, its reflection and its caustic scale with the
plate by one planar track, 3 to 5 hours. They are one group; they never
slide against the ledge. Check the contact point on the first, middle,
last and worst frames to within 1 px.

## Step 3: the layers, bottom to top

1. Plate (resized to 1080p at most; see step 5).
2. Contact shadow: blur 4 to 8 per cent of the bottle's width, 35 to
   55 per cent opacity, tight to the base.
3. Cast shadow: away from the window; length from a plate object (an
   object of known height and its shadow length give the ratio; apply
   it to 115 mm). Far end blurred 2 to 3 times the near blur.
4. Caustic (see step 4), on the marble beside the shadow.
5. Reflection on the polished ledge: 15 to 25 per cent of the bottle,
   fading over about the bottle's height, stronger at a grazing angle
   (at 8 degrees the Fresnel reflectance is high [S21]); blurred to
   the ledge's polish.
6. The bottle, from the photograph, with the plate's window as soft
   shapes in the glass if the photograph does not carry them.
7. Rim light: 2 to 4 px wide, 10 to 20 per cent, on the window side.
8. Cap specular (step 6), grain, lens finish.

## Step 4: caustics

A caustic is the bright, bent light that glass throws beside its
shadow [S51]. It is a light effect on the surface, never a texture on
the bottle:
- Motivated by the window; a focused patch on the side of the
  bottle away from the window.
- 5 to 15 per cent of the key light on that surface, so it shows on
  black marble without lighting the marble.
- Slow: it moves with the push and with a drifting cloud or a
  curtain, not like water in a pool, at a few pixels a second.
- Never on the product, and never the same patch on every frame.
- Made with a Blender caustic render of a plain glass
  model of similar size, or by a service; held for machine check.

## Step 5: when the plate was resized

A 720p plate in a 1080p film is a plain resize; no upscaler makes it
sharper and nothing goes past 1080p (5ay, 4pa). Do not sharpen the
product to meet it:
- Match the product's edge width to the plate's within 0.5 px.
- Blur the product 0.3 to 0.6 px.
- Ask the Generation Specialist for a new take if the plate is too soft.

## Step 6: the cap, the label, the liquid

- "Richer gold" is declined as a hue change. A harder specular from
  the plate's light is allowed. The cap stays within delta E 2000 of
  3 of the brand sheet (here a copper cap, CIELAB 58, 22, 40) after the light is
  divided out [S32].
- The label is compared character for character at 100 per cent on the
  first, middle and last frames; Arabic and Latin both.
- A swirl in the liquid needs real footage of the real bottle. We book
  no shoot (4so): ask the client for their own footage; without it,
  decline and say so to the Creative Director.

## Step 7: pipeline and delivery

sRGB photographs converted once to ACEScg, straight alpha, range
stated, 16-bit EXR, lossless intermediates, one encode; dither 0.5 to 1
per cent before 8-bit; banding test at four times contrast on the
gradient of the window and the marble ([cinema delivery](
../frameworks/cinema-delivery-exr-acescg.md) for a screen job).
Cinema pre-roll needs a mastering house; a craft submission may carry
disclosure rules for generated material: ask the Creative Director.

## Answer the wishes in one table

Give the Creative Director each wish, a verdict and its cost, for
example:

- The bottle on the ledge for the whole shot: yes; 3 to 5 hours of
  tracking.
- Caustic light through the glass: yes, on the marble, motivated by
  the window; 2 to 4 hours, held.
- The liquid swirling: no, unless the real bottle is filmed with real
  liquid; only the client's own footage gives it.
- The cap richer: not by hue; a harder specular, 1 hour, cap within
  delta E 2000 of 3.

## 2.5D: when a flat layer will do

A 2.5D move places flat layers at depths and moves the camera a
little; parallax comes from the gaps in depth. For a photographed
bottle as a card, it holds up to a push of about 5 per cent or an
orbit of about 5 degrees [judgment]; beyond that the flat bottle shows
its flatness, and you need more photographs at the new angles or a 3D
job ([turntable and 3D jobs](turntable-and-3d-jobs.md)).

## Hours and holds

8 to 14 hours for one hero shot [judgment]. Held for machine check:
glass edges, reflections, the cap highlight, the caustic. Before and
after of the same frames, first, middle, last and worst.

Worked example: [Nawras Cream jar](../examples/nawras-cream-hero.md).
