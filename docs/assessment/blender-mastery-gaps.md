# Blender mastery: gap audit, 13 Dec 2026

Unit U-blender-mastery (`LEDGER.md` 4gs, 4gt, 4gu). Pack:
`skills/blender/`, read as it stood at head 1c86d95f3 (43 topic files).
Bar (4gt): the best practitioner alive, for the features the agency
uses.

## Method and limits

- Compared the pack, term by term, with the Blender 5.3 manual pages
  for cameras, Cycles sampling, light paths, performance, volumes,
  GPU rendering, object settings, the Principled BSDF, instances and
  the sky node; the OpenStreetMap wiki and licence; the Poly Haven and
  ambientCG licences; a Blender Conference talk page; and the README
  and LICENSE of each open repository named in
  `skills/blender/repos-and-add-ons.md`.
- Ran every claim about behaviour on bpy 5.3.1 where a run could show
  it. Each measured claim in the pack is cited to the run.
- Limits, stated plainly: no GPU was rented, so city render times are
  assumptions with the formula given; add-ons were not installed, so
  none is certified for 5.3.1; the conference talk was read as its
  published abstract and not as video; and whether a city looks real
  is judged by a viewer, not by the agent.
- The settings reference in the pack (every Cycles and render
  property, with defaults) was already complete. The gaps below are
  in subject coverage and decision rules, not in settings.

## Gaps found, and where each is closed

Each line: what the best practitioners and the vendor's reference
say, source, and the file that now holds it.

1. **Procedural cities and large environments** were outside the
   pack's scope. A practitioner's order of work is layout and
   terrain, then buildings grown from the ground up, then props, then
   procedural shading [S431]. Closed: playbook-city-and-environment.md
   and the eight city files.
2. **Instancing and memory at scale.** Instances share one copy of the
   geometry; nested instancing holds to eight levels; processing is
   per unique geometry [S406]. The pack held the scatter recipe but
   not the decision between instance and realize. Measured on 5.3.1:
   2 MB instanced against 858 MB realized for 10,000 copies of a
   1,280-face sphere [S40]. Closed: city-scatter-and-instancing.md.
3. **Level of detail by camera distance** in geometry nodes. Tested:
   Active Camera, Object Info, distance, Pick Instance; the variants
   must be wrapped with Geometry to Instance [S40]. Closed:
   city-buildings-procedural.md.
4. **Sky models.** The sky node's Multiple Scattering model is the
   most accurate; the others are legacy; the sky is very bright and
   needs lower exposure [S401]. The pack named the node but gave no
   rule. Closed: city-sky-light-atmosphere.md.
5. **Many lights and the light tree**, with the cases it cannot
   handle [S402], and **light linking** with shadow blockers
   [S408]. Measured: error 0.0421 with the tree against 0.0542
   without at 16 samples, 400 point lights [S40]. Closed:
   city-sky-light-atmosphere.md.
6. **Volumes.** Null-scattering default, biased ray marching and step
   rate [S405]; volume bounces default to 0 on 5.3.1 [S40]. Closed:
   city-sky-light-atmosphere.md.
7. **Memory controls as decision rules**: tile size, the `.tx` texture
   cache and the `maketx` command, persistent data, compact BVH and
   spatial splits [S403]; smaller textures first for GPU memory
   [S409]. The settings were listed, the order of use was not.
   Closed: city-scatter-and-instancing.md, city-materials-at-scale.md,
   city-render-cost.md.
8. **Animation denoising and the animated seed.** The manual advises
   the animated seed for animations [S402]; it is off by default
   [S40]. Closed: city-render-cost.md.
9. **Camera traps at scale.** The clip end defaults to 1,000 m
   [S40], so a far skyline is cut; lens shift keeps verticals
   parallel; shallow depth of field reads as a miniature
   [S412]. Closed: city-flythrough-camera.md.
10. **Materials at scale**: per-instance random and instancer
    attributes [S429], thin wall for window sheets and the coat
    layer for water films [S428]. Closed: city-materials-at-scale.md.
11. **Map data.** OpenStreetMap licence duties [S413], the height and
    level tags a generator reads [S414], and the limits of the
    public query servers [S416]. Closed: city-streets-blocks-terrain.md.
12. **Free assets and add-ons with licences.** Poly Haven and
    ambientCG are CC0 [S417][S425]; fourteen repositories read for
    licence and activity [S427][S430]. Closed: repos-and-add-ons.md.
13. **Traffic and crowds**, and what is too costly to simulate. A
    tested curve-sampling recipe for cars [S40]. Closed:
    city-traffic-and-crowds.md.
14. **Library workflow** for variants across jobs: linking node groups
    from a library file, tested [S40]. Closed:
    city-buildings-procedural.md.
15. **A runnable headless builder.** Closed:
    `skills/blender/scripts/build-tower-block.py` and its test.
16. **UAE specifics**: dust and haze in the sky settings, turquoise
    shallow water, mostly dry roads, a white-heavy car mix flagged
    unverified. Closed in the city files, marked as judgment or
    unverified where no source was read.

## Gaps in other genres (listed, no files written here)

Seen while comparing the pack with the manual; the genre units own them.
- Vehicles and action: rigid-body and vehicle motion, destruction
  caches, speed ramps and motion blur on fast objects, camera shake
  for impact. The pack's simulation file holds cloth, fluid and cost
  only.
- Characters and animation: the pack has rigs and keyframes but no
  retargeting, facial animation, crowd-quality walk cycles or
  character shading (hair, skin, eyes) beyond one grease pencil file.
- Product, motion design and the daily-creator workflow: turntable and
  packshot lighting rigs, caustics and glass studies, reusable
  templates and batch rendering of many cut-downs, a fast daily route
  from brief to post. The pack's product playbook is one file.

## Gaps left open

- GPU timings for a city (rented machine out of scope, 4gu). The
  costing in city-render-cost.md is a formula with stated assumptions.
- Add-ons untested on 5.3.1: each verdict says "test first".
- Lane widths, car colour shares and street lamp strengths are marked
  unverified; they need a source or a measurement.
- Practitioner detail beyond one talk abstract: no studio breakdown
  was retrievable, so studio-specific methods (for example a given
  studio's custom node library) are not claimed.
- Areas of the pack outside cities (cutting, compositing, colour,
  tracking, sound, delivery) were checked by term search against the
  manual only; no deeper audit of them is claimed here.
- Whether an agent's city passes a viewer's eye: the judging sheet
  (judging-a-finish.md) is the control.
