---
name: blender
description: >-
  Shared knowledge pack on finishing every type of film in Blender 5.3,
  driven by Python without a screen on a rented GPU machine: the video
  sequencer for real cutting, the compositor (keying, masks, colour in
  OpenColorIO and ACES, glow, grain, depth of field, motion blur),
  motion tracking and stabilisation, 3D for product and type, Cycles
  and EEVEE choices and render cost, sound and where it must leave
  Blender, headless bpy, what the product's engine supports today, a
  playbook per film type and how to judge a Blender finish. Load before
  cutting, compositing, grading, mixing or reviewing a film finished in
  Blender.
---

# Blender finishing

## What this pack is for

Every film the agency delivers is finished in Blender, driven by code,
on a rented graphics-card machine (`LEDGER.md` 4bv). Held by the film
editor, compositor, colourist, sound designer, generation specialist
and quality reviewer. It is craft knowledge for a program that cannot
see: every rule below is a number, a setting or a check an agent can
run, with what only a person or viewer can confirm marked as such.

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
9. A render is judged beside its references by a viewer; the agent
   reports measures and says what it could not see (judging-a-finish.md).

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
- Prepared for a person to release: any final render sent to a
  client, anything published, any spend above the job's approved
  budget, any real person's likeness or voice.
- Never: leave a rented machine running after a job; render client
  footage on a machine the owner has not approved; claim a
  standard is met; assert smoothness or sound quality unheard.

## Router

- [Engine support](engine-support.md): read first, for what the
  finishing engine builds and refuses today.
- [Cutting in the sequencer](vse-cutting.md): read when building a
  timeline: strips, retiming, joins, multicam.
- [Proxies, frame rates, sync](vse-proxies-sync-framerates.md): read
  when footage is heavy, mixed in rate or out of sync.
- [Blender against Resolve and Premiere](vse-versus-resolve-premiere.md):
  read when deciding whether Blender can finish a film.
- [Keying, masks, roto](compositor-keying-masks.md): read to remove
  a background or isolate a subject.
- [Colour in OCIO and ACES](colour-ocio-aces.md): read for colour
  management, view transforms, grades and looks.
- [Lens and finish effects](lens-and-finish-effects.md): read for glow,
  grain, depth of field, motion blur and the cheap tells.
- [Tracking and stabilising](tracking-and-stabilisation.md): read when
  footage must be stabilised or something placed into it.
- [3D for marketing](three-d-marketing.md): read for product shots,
  3D type and packshots.
- [Render engines and cost](render-engines-and-cost.md): read when
  choosing Cycles or EEVEE and budgeting GPU time.
- [Sound in Blender](sound-in-blender.md): read when a film has sound.
- [Python and headless](python-headless.md): read when writing or
  debugging a job script, and for 5.3 version notes.
- [Strip reference](strip-reference.md): read to set, read or check any
  strip property: creators, timing, trims, blend, every strip type.
- [Effects and modifiers](effect-and-modifier-reference.md): read for
  effect strips, transitions and strip modifiers with every parameter.
- [Compositor nodes: colour](compositor-nodes-color.md): read for grade
  nodes and colour-space names.
- [Alpha, maths, filters](compositor-nodes-alpha-math-filters.md): read
  for alpha, maths, blurs, glare, defocus and denoise nodes.
- [Keying and transform nodes](compositor-nodes-matte-transform.md):
  read for keying, masks, tracking nodes, crops and transforms.
- [Compositor nodes: input and output](compositor-nodes-io.md): read for
  input, file output and utility nodes.
- [Cycles settings](cycles-settings.md): read for every Cycles setting.
- [EEVEE and view-layer settings](eevee-and-layer-settings.md): read
  for every EEVEE and pass setting, and the headless GPU limit.
- [Render and output settings](render-output-settings.md): read for
  every render setting, compositor and sequencer switches, formats.
- [Encoding and colour settings](encoding-and-colour-settings.md): read
  for codec, container, GOP, audio and view-transform choices.
- [Tested recipes](python-recipes.md): read for working bpy scripts and
  measured results.
- [Headless errors](headless-troubleshooting.md): read when a job fails
  or returns a wrong or empty file.
- [Delivery and export](delivery-and-export.md): read when setting
  codec, container, colour tags and checks on the file.
- [Arabic and the UAE](arabic-and-uae.md): read when a film has
  Arabic text, right-to-left layout or a UAE colour or calendar fact.
- [Playbook: live action](playbook-live-action.md): read for filmed
  brand, testimonial and event films.
- [Playbook: creator style](playbook-creator.md): read for vertical,
  fast, talking-head and captioned films.
- [Playbook: product](playbook-product.md): read for product films
  and packshot animation.
- [Playbook: generated](playbook-generated.md): read when the picture
  comes from a generation service.
- [Playbook: motion-led](playbook-motion-led.md): read when graphics
  and type carry the film.
- [Judging a finish](judging-a-finish.md): read before reviewing or
  scoring a render against the quality bar.
- [Sources](sources.md): read when a claim needs checking.
