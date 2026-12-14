# Vehicles: paint, chrome, glass, tyres, night and wet roads

Verified: 2026-12-14 (read in full; the Principled BSDF and Light
Paths manual pages re-read and 5.3.1 socket defaults read headless the
same day; S611 and S635 re-read too; S618 is a vendor blog, so the habit it
backs stays [judgment]).

Read for: shading a car so it holds up in close shots, lighting it, and
building a night or wet street.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Studio or closeup film: studio softboxes and strips fit; a plain
  HDRI alone does not (no designed highlights on the body lines).
- Outdoor film: a sky HDRI plus sun fits; a studio rig does not.
- Night street: wet road with a Coat water film fits; a rough dry road
  does not give the streaks clients expect.
- Beauty headlight beams: unbiased volume fits; Biased ray marching
  fits previews only (it trades detail for time).
- Single-sided windscreen: Thin Wall fits; a thick solid needs real
  thickness instead.

## Map

When a car looks like plastic, read from "Paint". For glass and chrome,
read from "Glass, chrome, tyres". For lights, read from "Lighting". For
night and rain, read from "Night and wet roads".

## Paint

- Principled BSDF has a Coat layer made for lacquer or car paint:
  weight (0 or 1 for physical work), roughness, IOR, tint and its own
  normal [S610]. Starting point stack: base colour, metallic 0.6 to 0.9 for
  metallic paint, base roughness 0.3 to 0.5, Coat weight 1, Coat
  roughness 0.0 to 0.05, Coat IOR 1.5. [S610] gives the controls; the
  values are [judgment]. Defaults on 5.3.1, read 2026-12-14: metallic
  0, roughness 0.5, IOR 1.5, Coat Weight 0, Coat Roughness 0.03, Coat
  IOR 1.5, Thin Film Thickness 0 (off; sockets Thin Film Thickness and
  Thin Film IOR), Anisotropic 0, Anisotropic Rotation 0, Transmission
  Weight 0, Emission Strength 0 [S40]. A new material is therefore a
  dull dielectric: nothing in the stack above is on by default.
- Flakes: a fine Voronoi or noise into the base Normal (bump), never
  into the Coat Normal, so the lacquer stays smooth over sparkly
  metal [S610]. Scale the flake to 0.1 to 0.5 mm in real units. [judgment]
- Candy or pearl: Coat Tint for candy; Thin Film (Cycles only) for
  colour that shifts with view angle [S610].
- Matte wrap: Coat roughness 0.25 to 0.4, metallic 0. [judgment]
- Dirt and dust: Sheen weight low, or a mask on roughness [S610].
- Trap: a low-poly body with perfect paint shows facets in the
  reflection; fix the mesh, not the shader.
- Trap: pure white or black paint never needs metallic; keep 0.

## Glass, chrome, tyres

- Chrome: metallic 1, roughness 0.02 to 0.06, base colour near white.
  Trap: chrome in an empty scene reflects black; it needs an HDRI or
  big light panels around it. [judgment]
- Glass: transmission weight 1, IOR 1.45 to 1.52. A single-sided
  windscreen mesh needs Thin Wall on, or it refracts twice and goes
  dark [S610]. Give a thick glass a real thickness instead.
  Cycles needs transmission bounces of 8 or more (default 12 on
  5.3.1; volume bounces default 0, so a headlight beam shows nothing
  until it is raised [S40]) for cabins seen
  through glass; raise it until the interior stops going black [S634]
  [judgment].
- Tyres: rubber base colour about 0.02 to 0.04, roughness 0.7 to 0.9;
  tread by a displacement or a geometry-nodes profile; sidewall text
  as a bump. Dust: Sheen [S610].
- Brake discs and brushed rims: metallic 1 with Anisotropy; it is
  Cycles only and stretches the highlight along the tangent [S610].
  Trap: anisotropy needs a tangent; set Anisotropic Rotation 0.25
  if the streak runs the wrong way [S610].
- Headlight lens: clear glass over an emissive bulb; the beam on
  the road is a separate spot light (see below).

## Lighting

- A car is a mirror: its look is its reflections. Light with large
  soft boxes and strip lights, plus a horizon line, not a few points.
  A single HDRI from Poly Haven (CC0) gives the base [S615]. [judgment]
- Studio starting point: one large overhead softbox, two long strips at the
  sides (the strips draw the body lines), a dark floor with a
  gradient. Depart when: an outdoor film. Use the sky HDRI plus a
  sun, and keep the horizon in reflections.
- Dubai light: low sun, dust haze, warm; midday sun is hard and white.
  Shoot "golden hour" with the sun 5 to 15 degrees above the horizon.
  [judgment]
- Noise on glossy bodies: Filter Glossy 1.0 as a starting value, and
  clamp indirect light, before adding samples [S634].
- Trap: a small bright sun against a mirror body gives fireflies.
  Use a sun with a 0.5 degree angle (the real sun) not 0; a new Sun
  lamp on 5.3.1 already has 0.526 degrees [S40].

## Night and wet roads

- Wet asphalt is darker and glossier. Model it as a base colour
  darkened by 30 to 50 per cent plus a water film: Coat on the road
  material with weight from a puddle mask, roughness 0.0 to 0.1 and
  IOR 1.33 (the Coat IOR range is 1.0 to 2.0 [S610]). [judgment]
- Puddle mask: a low-frequency noise through a colour ramp, hard
  threshold. Wet streets stretch light into long vertical streaks;
  keep the camera low (under 1.2 m) and the lights large. [judgment]
- Neon and signs: emission strength 5 to 50 on a mesh; they light
  the street in Cycles but add noise; add real lights behind
  the biggest signs. [judgment]
- Headlight beams in air: a spot light plus world volume scatter or a
  cone mesh with Principled Volume (scatter, absorption, anisotropy)
  [S611]. Volume scattering bounces are set in Light Paths [S634]; the
  step settings (Biased mode) trade detail for time [S635]. Starting point:
  null scattering (unbiased) for beauty; Biased only to save time.
- Rain: streak instances (geometry nodes) with motion blur, or a
  rain layer in the compositor; add splashes by small ring meshes.
  Trap: rain lit only from behind disappears; it must be backlit.
- Trap: a night scene with no sky. Add a deep blue world at strength
  0.02 to 0.05 so shadows are not dead black. [judgment]

## Cost on the rented GPU

Cars in Cycles with glass and a volume beam are the slow case. Time
three frames first, per
[render-engines-and-cost.md](../../render-engines-and-cost.md);
a studio turntable is cheap, a wet street with volumes is not.
