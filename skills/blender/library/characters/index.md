# Characters and animation: index (unit B3)

Read: 2026-12-13. Read this first for any film with an invented
character: bodies, rigs, captured motion, hair, cloth, crowds, looks
from photoreal to toon, 2D, and speech. The files were written from
the Blender 5.3 manual and public studio write-ups. Blender itself is
not installed in the build environment; the bpy 5.3.1 module from PyPI
was, and the snippets marked [S755] were run with it. Steps marked
[unverified] were not run and need a test on the render machine.
Only invented characters; no real person's likeness (4fq).

## Topic files

- [Modelling and retopology](character-modelling-retopo.md): read to
  make or source a body that deforms; scale, topology, budgets.
- [Rigs, skinning, faces](character-rigging-skinning.md): read for
  Rigify and alternatives, weights, shape keys, drivers, pose library.
- [Capture, retargeting, cycles](character-mocap-retarget.md): read for
  markerless capture from video, clean-up, walk cycles, the NLA.
- [Hair, cloth, crowds](character-hair-cloth-crowds.md): read for hair
  curves, fur, garments and crowds by distance.
- [Photoreal skin and eyes](character-looks-photoreal.md): read for
  skin shading, eyes, face light and the cost of a closeup.
- [Toon, anime, NPR](character-looks-toon-npr.md): read for toon
  ramps, outlines, anime conventions and rendering on twos.
- [2D and mixed 2D in 3D](character-grease-pencil-2d.md): read for
  drawn and cut-out characters and Line Art on 3D bodies.
- [Lip sync to a voice](character-lipsync.md): read to animate a mouth
  from an ElevenLabs voice, in English or Arabic.

## Playbooks (brief to FFmpeg finish)

- [3D mascot film](playbook-char-mascot-3d.md): a Reel with a mascot.
- [Toon or anime film](playbook-char-toon-anime.md): a stylised explainer.
- [2D and mixed film](playbook-char-2d-mixed.md): a drawn character.
- [Talking character](playbook-char-lipsync-talker.md): a voiced guide.
- [Captured motion and crowds](playbook-char-crowd-mocap.md): a scene
  with many people.

## Tools, lists and checks

- [Open repositories and licences](repos-b3.md): what to use, study or
  reject.
- Script: `scripts/viseme-keys.mjs` plans shape key keyframes from
  Rhubarb cues and writes the headless bpy job; its test is
  `scripts/viseme-keys.test.mjs`. `scripts/alignment-cues.mjs` turns
  ElevenLabs character timings into those cues (its test is
  `scripts/alignment-cues.test.mjs`).
- Questions with keys: `evals/blender/b3-questions.md` and the
  selection questions in `evals/blender/b3-questions-2.md`.
- Landing test: `landed-blender-b3.test.mjs`, in the repository's
  tool tests.
- Sources S700 to S761: [sources](../../sources.md).

Related in this pack: [3D animation, rigs](../../three-d-animation-rigging.md),
[Simulations](../../three-d-simulations.md),
[Grease pencil](../../three-d-grease-pencil.md),
[Render engines and cost](../../render-engines-and-cost.md).
