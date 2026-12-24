ROLE: WORKER

# W-CLEAN-POOL-MAKING: 3D, Blender and Nano Banana 3 in the clean pool (5cp)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 24 December: "Did the pool include all the 3D languages that we
need, like 3.js and stuff like that? Because these tools are a must ...
you definitely need to include with the guide how to use them properly."
And: "the prompt guide, the full guide from Nano Banana need to be
included. Of course, Nano Banana 3."

Base: claude/adoring-rubin-ijyjx6. Your message names ONE page of these.
Write for a seat that has never used the tool and must reach the level of
our 54 cases (`clean-pool/websites/cases/`). Read how-to-think.md,
how-to-build.md, how-to-move.md, rules.md and blacklist.md first: say
nothing twice, contradict nothing, point to them.

1. `make-3d-live.md`, branch claude/w-make-3d. three.js 0.187.0 in depth:
   scene, camera and lens, real light (environment, key, contact shadow),
   real materials (glass, metal, fabric, liquid, skin of the product),
   GLB loading and compression, textures, animation clips and scroll,
   picking and turning by hand, post effects and their cost, shaders
   (GLSL and TSL) for light, air and transitions but never to draw a
   picture (B14), WebGPU with its WebGL fallback, instancing, phone
   budgets, frame rate, loading, no-3D fallback, Arabic beside 3D,
   clean-up, and what goes wrong. Which cases show each.
2. `make-blender.md`, branch claude/w-make-blender. Blender FOR WEBSITES:
   when it is right (a film or stills made in advance; a model cleaned
   and prepared for live 3D; baked light), run without a screen, from the
   client's photo to a model, clean geometry, materials, light and lens
   that look photographed, camera moves timed to scroll, loops, render
   settings, transparent film, export to GLB, sizes, and what gives a
   cheap render away. Our own packs in skills/blender are the source.
3. `make-pictures.md`, branch claude/w-make-pictures. The FULL Nano
   Banana 3 guide: every point of Google's own guide, how a prompt is
   built (subject, place, light, lens, material, what the picture is
   for), references (how many, how each is named), edits, several turns,
   words inside a picture in English and Arabic, sizes and ratios
   (never 4K, 5ay), people who look real, products kept true, the
   client's logo, phone crops, what it does badly, the exact fields on
   our road, and ten worked prompts for ten unlike website scenes with
   the reason for each line. Sources: docs/benchmarks/makers/
   picture-nano-banana-3.md and -road.md, org/guide-coverage/
   nano-banana-3/, skills/generation-specialist/frameworks/
   makers-picture-nano-banana.md. Open Google's own pages again and
   check each point still stands; older versions' advice stays out.

Rules: UAE only; British spelling; plain words; lines of 80 characters,
at most 300 lines a file (a second file `-2.md` when needed, never a
point dropped to fit). Every figure comes from a source you opened or a
run you made: name it in docs/verification/clean-pool/<page>-sources.md.
Every code recipe is run here and seen by you (1440 and 390 wide; Blender
renders small). Look at what you made: if it looks cheap, the recipe is
wrong. No picture or film model is called: nothing is generated now (5cm);
say on the page which advice is from the maker and which we have tried.
No GSAP, Remotion, Lenis, OGL. No new package. No client names.

Done when a fresh reader (a sub-agent given only your page and one invented
UAE business) produces a working result without asking anything; file that
result. Checks: node tools/check-lines.mjs, node tools/check-names.mjs,
node tools/clean-pool-finder.mjs check. Push there only, no pull request.
75 minutes. Report by send_message to the lead: the hash, what was tried
and seen, what is only the maker's word, what is still open.
