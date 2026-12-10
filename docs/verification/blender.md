# Verification note: blender

What was built: the shared pack `skills/blender/` (router, 20 topic
files, sources) and `evals/blender/questions.md` (32 questions). It
holds finishing every type of film in Blender 5.3 driven by Python on
a rented GPU machine, and what the product's finishing engine supports
today. Its entry in `org/packs.json` is `kind: shared`.

## Coverage map

- Video Sequencer cutting, retiming, joins, multicam, ripple:
  vse-cutting.md.
- Proxies, frame rates, sync: vse-proxies-sync-framerates.md.
- Limits against Resolve and Premiere: vse-versus-resolve-premiere.md.
- Compositor keying, masks, rotoscoping: compositor-keying-masks.md.
- OpenColorIO, ACES, views, HDR: colour-ocio-aces.md.
- Glow, grain, depth of field, motion blur, denoising, cheap tells:
  lens-and-finish-effects.md.
- Tracking and stabilisation: tracking-and-stabilisation.md.
- 3D for marketing: three-d-marketing.md.
- Cycles or EEVEE and render cost on a rented GPU:
  render-engines-and-cost.md.
- Sound inside Blender and where it leaves: sound-in-blender.md.
- Headless `bpy`, version notes for 5.3: python-headless.md.
- What the engine supports and refuses: engine-support.md.
- Playbooks per film type: playbook-live-action.md,
  playbook-creator.md, playbook-product.md, playbook-generated.md,
  playbook-motion-led.md.
- Judging a finish against the quality bar: judging-a-finish.md.
- Delivery and export: delivery-and-export.md.
- Arabic and UAE: arabic-and-uae.md.

## Checks

`node tools/validate-pack.mjs skills/blender`, `node tools/check-org.mjs`
and `node tools/check-lines.mjs` were run; results are in the
commit that carries this note.

## What remains

- Role packs hold a shared pack by linking to its entry; those links
  sit in the role packs' own files.
- Cost figures use example frame times, to be replaced by measured
  ones from test renders on the rented machine.
