ROLE: WORKER

# Brief: scene-kit passes rendered on the GPU studio

Branch `claude/w-scene-passes-gpu`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 120 minutes.

## Goal and done-when

`LEDGER.md` 4jx: a Blender scene's passes (beauty, depth, normals,
object masks) are the references for Nano Banana 3. `packages/
scene-kit` renders them with a local Blender (`renderScene`); our
agents have no local Blender, only the GPU studio (Runpod endpoint,
`engines/gpu-studio/`, job kind `blender`: a script, files, args, and
outputs put to URLs). Done when:

1. `packages/scene-kit` has a remote runner beside `runner.ts`: it
   sends the scene job and the three `blender/*.py` scripts as a
   `blender` job to the GPU studio and returns the same files and
   `manifest.json` as a local run. Map the job contract in
   `engines/gpu-studio/studio_jobs.py` and `handler.py` and the
   existing client code that calls the studio (search
   `packages/` for the endpoint or `runpod`) and reuse it.
2. If the studio's `blender` job cannot return the pass files as it
   stands (size, count or output rules), change `engines/gpu-studio/`
   minimally, with tests in its `test_*.py`, and say in the report
   that the image must be rebuilt (the lead rebuilds and redeploys;
   you do not touch Runpod or the workflow).
3. Tests with a fake studio: the job sent is valid by
   `studio_jobs.validate`'s rules, and the returned files are written
   as a local run writes them.
4. `packages/scene-kit/src/render/README.md` gains a short "On the GPU
   studio" section; the "Passes" step of
   `skills/generation-specialist/playbooks/blender-scene-then-render.md`
   names the remote runner in place of "not found".
5. One live proof only if the studio is reachable from your session
   (jobs to `api.runpod.ai/v2/sehrgcyc3oa5bx/` with
   `Authorization: Bearer dummy`; the proxy adds the key): one small
   packshot, 512 x 512, three passes, at most 3 minutes of GPU. If it
   is not reachable, say so; do not work around it.

## Scope

In: `packages/scene-kit/` (src, tests, README), `engines/gpu-studio/`
only as in 2, the one playbook step named in 4. Out: every other file,
`packages/media-gen/`, `site-v3/`, `.github/`.

## Decisions made

- One correct path: a failed job fails with the studio's words; no
  silent fallback to a local Blender.
- Lines at most 80 characters, files under about 300 lines, functions
  under about 30. British spelling.
- `pnpm install --frozen-lockfile`, never `npm install`.

## Checks to run

The scene-kit package's test and typecheck scripts (see its
package.json), `python3 -m pytest engines/gpu-studio` if you change it,
`node tools/validate-pack.mjs skills/generation-specialist`,
`node tools/check-lines.mjs`.

## Report

Files changed, what you reused, whether the image needs a rebuild,
the live proof result or why there was none, test output summary.
Push to your branch only; open no pull request.
