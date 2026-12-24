---
name: blender
description: >-
  Shared knowledge pack on finishing every type of film in Blender 5.3,
  driven by Python without a screen on a rented GPU machine: the video
  sequencer for real cutting, the compositor (keying, masks, colour in
  OpenColorIO and ACES, glow, grain, depth of field, motion blur),
  motion tracking and stabilisation, 3D for product and type (modelling,
  materials, light, animation, geometry nodes, simulation, grease
  pencil, Arabic text in 3D), Cycles and EEVEE choices and render cost,
  procedural cities and large environments,
  sound and where it must leave
  Blender, headless bpy, what the product's engine supports today, a
  playbook per film type and how to judge a Blender finish. Load before
  cutting, compositing, grading, mixing or reviewing a film finished in
  Blender.
---

# Blender finishing

**Objects are never drawn in code.** For client work, do not build a
thing a visitor would name (an object, building, plant, person or
place) from primitives, scripts or geometry nodes. Ask the picture seat
for a generated picture or film, or use the client's own picture or a
generated, scanned or supplied model. The modelling and city pages here
do not change that: they serve finishing such material.

## What this pack is for

Every film the agency delivers is finished in Blender, driven by code,
on a rented graphics-card machine (`LEDGER.md` 4bv). Held by the film
editor, compositor, colourist, sound designer, generation specialist
and quality reviewer. It is craft knowledge for a program that cannot
see: every rule below is a number, a setting or a check an agent can
run, with what only the viewer or reader panel can confirm marked as such.

The web developer does not run Blender. It reaches Blender through
`media_render` and `media_make`, and reads the rest of this pack for
what to ask. Scripts named in this pack run inside the engine on the
rendered job; they are not commands for the agent.

Pointed to, never restated: loudness targets and mixing
([video-editing](../video-editing/SKILL.md)); motion graphics numbers
([motion-design](../motion-design/SKILL.md)); platform ceilings
([platform-specs](../platform-specs/SKILL.md)); the quality bar
(`docs/standards/quality-bar.md`).

## Operating principles

1. Ask the engine first. Before specifying an effect, read
   engine-support.md: the engine refuses what it does not build, by
   name, and a refusal costs a round trip.
2. Cut in the sequencer, finish in the compositor, and keep one
   colour pipeline from import to export (colour-ocio-aces.md).
3. Pick the cheapest render that passes the bar: sequencer on CPU,
   EEVEE for graphics, Cycles only where light must be true
   (render-engines-and-cost.md).
4. Prove a script on a short range before the whole film; a headless
   run gives no preview (python-headless.md).
5. Sound is finished outside Blender: it carries levels, fades and
   ducking; the mix and loudness pass is ours (sound-in-blender.md).
6. A key, a track or a stabilise that fails is repaired or reshot,
   never hidden under a filter (compositor-keying-masks.md).
7. Arabic lettering is shaped and checked outside Blender's text
   object (arabic-and-uae.md).
8. Test every node, property and choice on the installed version
   before a job; the latest manual can describe a newer release
   (python-headless.md, headless-troubleshooting.md).
9. A film or still is judged by the Gemini watching note beside its
   references; the agent
   reports measures and says what it could not see (judging-a-finish.md).
10. Before a paid or long render, run the free model check and
   reference check in the scene kit and fix every finding
   (judging-a-finish.md, ledger 4eb).
11. One piece for every platform (ledger 4df): build and render the
   scene once; other ratios are reframed or extended from it, not new
   scenes.
12. Blender blocks, lights, moves and renders generated, scanned or
    supplied models and lettering. It does not build an object from basic
    shapes for a client's piece, nor draw a logo symbol (`LEDGER.md` 5bd,
    5be). Grey blocking that only plans a camera, never shown, stays.
    Where a file here builds a shape by script (bottle, tower, gem, car,
    mascot), use it for a test or a camera plan only.
13. Frame rate: 24 fps is for cinematic film only; all other movement
    is 30 to 60 new frames a second (`LEDGER.md` 5ai). Where a file's
    loop, sting or turntable example says 24 or 25, build it at 30.

## Definition of done

A finish is done when: the job file names the Blender version, every
effect asked for is on the engine's built list or marked as a
workaround, the render report names the device that ran, delivery
checks pass on the file (delivery-and-export.md), and the judging
sheet has a line for every area with its evidence.

## Escalation

Creative questions go to the creative director; a film the engine
cannot finish goes to the lead with the test that showed it; a
client's own footage with consent or rights gaps goes to the
compliance owner before any render is paid for.

## Acting alone

- Alone: read and cut footage in a job file, build compositor and
  grade settings, run draft renders, measure files, write judging
  notes, run a rented machine for the length of one approved job.
- Prepared for the client to release (release level, LEDGER 4a): any final
  render sent to a client, anything published,  any real person's
  likeness or voice.
- The owner's alone: any spend above the job's approved budget.
- Never: leave a rented machine running after a job; render client
  footage on a machine the owner has not approved; claim a
  standard is met; assert smoothness or sound quality unheard.

## Router

- [Engine support](engine-support.md): read first, for what the engine builds.
- [Cutting in the sequencer](vse-cutting.md): read for strips, retiming, joins.
- [Proxies and sync](vse-proxies-sync-framerates.md): read for heavy footage.
- [Blender or Resolve](vse-versus-resolve-premiere.md): read to decide fit.
- [Keying, masks, roto](compositor-keying-masks.md): read to key out a
  background.
- [Colour in OCIO and ACES](colour-ocio-aces.md): read for views, grades.
- [Lens and finish effects](lens-and-finish-effects.md): read for glow, grain.
- [Tracking, stabilising](tracking-and-stabilisation.md): read to stabilise,
  place.
- [3D for marketing](three-d-marketing.md): read for product shots, type.
- [3D modelling](three-d-modelling.md): read to model product shapes, bevels.
- [3D materials](three-d-materials.md): read for PBR, glass, metal, labels.
- [3D light, camera](three-d-lighting-camera.md): read for lights, lenses.
- [3D animation, rigs](three-d-animation-rigging.md): read for keyframes, rigs.
- [Geometry nodes](three-d-geometry-nodes.md): read for scatter, arrays.
- [City and environment playbook](playbook-city-and-environment.md): read
  first for a city, skyline or large environment.
- [Procedural buildings](city-buildings-procedural.md): read for towers,
  facades, LOD, seeds.
- [Streets, terrain, water](city-streets-blocks-terrain.md): read for layout,
  OSM data, roads.
- [City scatter](city-scatter-and-instancing.md): read for instances, memory.
- [City sky and light](city-sky-light-atmosphere.md): read for sky, haze,
  night.
- [City materials](city-materials-at-scale.md): read for trim sheets, glass,
  wet roads.
- [Traffic and crowds](city-traffic-and-crowds.md): read for moving cars,
  people.
- [Flythrough camera](city-flythrough-camera.md): read for paths, lens,
  blur.
- [City render cost](city-render-cost.md): read to set and price a city
  render.
- [Open repositories](repos-and-add-ons.md): read before using any add-on
  or library.
- [Simulations](three-d-simulations.md): read for cloth, fluid, cost.
- [Grease pencil](three-d-grease-pencil.md): read for drawn strokes and draw-on.
- [Arabic text in 3D](three-d-arabic-text.md): read for shaped Arabic in 3D.
- [3D to compositor](three-d-compositor-handoffs.md): read for passes,
  products in plates.
- [Render engines and cost](render-engines-and-cost.md): read to pick an
  engine, budget.
- [Sound in Blender](sound-in-blender.md): read when a film has sound.
- [Python and headless](python-headless.md): read to write a job script; 5.3
  notes.
- [Strip reference](strip-reference.md): read for every strip property.
- [Effects, modifiers](effect-and-modifier-reference.md): read for effect
  strips and modifiers.
- [Nodes: colour](compositor-nodes-color.md): read for grade nodes.
- [Nodes: alpha, maths](compositor-nodes-alpha-math-filters.md): read for
  alpha, maths, blur nodes.
- [Nodes: key, transform](compositor-nodes-matte-transform.md): read for key,
  mask, crop nodes.
- [Nodes: input, output](compositor-nodes-io.md): read for input and file
  output nodes.
- [Cycles settings](cycles-settings.md): read for every Cycles setting.
- [EEVEE settings](eevee-and-layer-settings.md): read for EEVEE and pass
  settings.
- [Render settings](render-output-settings.md): read for every render setting.
- [Encoding settings](encoding-and-colour-settings.md): read for codec and
  colour choices.
- [Tested recipes](python-recipes.md): read for working bpy scripts.
- [Headless errors](headless-troubleshooting.md): read when a job fails or is
  empty.
- [Delivery and export](delivery-and-export.md): read for codec, container,
  file checks.
- [Arabic and the UAE](arabic-and-uae.md): read for Arabic text and UAE facts.
- [Playbook: live action](playbook-live-action.md): read for filmed brand films.
- [Playbook: creator style](playbook-creator.md): read for vertical, fast,
  captioned films.
- [Playbook: product](playbook-product.md): read for product films, packshots.
- [Playbook: 3D routes](playbook-3d-routes.md): read for turntables, jewellery
  macros and tower reveals.
- [Playbook: generated](playbook-generated.md): read for generated pictures.
- Render the look with a picture model from a Blender scene:
  Blender scene, then
  render (`../generation-specialist/playbooks/blender-scene-then-render.md`).
- [Website product packshot](website-product-hero-scene.md): read to build
  a scene for a real object whose exact shape a site must keep; not for
  heroes: [website order](../industry-playbooks/website-order.md).
- [Playbook: motion-led](playbook-motion-led.md): read for graphics-led films.
- [Judging a finish](judging-a-finish.md): read before scoring a render.
- [Sources](sources.md): read when a claim needs checking.
- [B4 index](b4-index.md): read for product, loops, 3D logos, daily line:
  [product films](b4-product-films.md), [liquids](b4-liquids-and-sims.md),
  [loops](b4-abstract-loops.md), [3D logos](b4-logo-and-type-3d.md),
  [generated hybrids](b4-generated-hybrid.md),
  [daily line](b4-daily-production-line.md), [repos](repos-b4.md),
  playbooks: [product](b4-playbook-product.md),
  [liquid](b4-playbook-liquid.md), [loop](b4-playbook-loop.md),
  [logo](b4-playbook-logo.md).
- [Vehicles and action](library/vehicles-action/index.md): read for cars,
  chases, destruction, fire, explosions, shooter looks.
- [Characters](library/characters/index.md): read for rigs, mocap, lip sync.
- [Cycles measured](cycles-settings-measured.md): read to pick settings.
- [Light and lens choices](three-d-lighting-camera-choosing.md): read to pick.
