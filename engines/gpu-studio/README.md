# GPU studio: a Runpod Serverless worker

The platform's GPU backend for generated photography and Blender
renders. The web agent never sees it: it reaches the worker through
`media_make` (image jobs, adapter `packages/media-gen/src/
runpod-studio.ts`) and `media_render` (Blender shots, renderer
`packages/studio/three-d/src/blender-runpod.ts`).

## Files

| File | What it is |
| --- | --- |
| `Dockerfile` | The worker image. Build from the repository root. |
| `handler.py` | Runpod handler (`runpod.serverless.start`). |
| `studio_jobs.py` | Job validation. Pure Python, tested without a GPU. |
| `zimage.py` | Z-Image-Turbo: bf16, 9 steps, guidance 0. |
| `blender_job.py` | Headless `blender -b -P script -- args` runner. |
| `setup.sh` | One-time install of Blender and weights on the volume. |
| `test_*.py` | Tests: `npm run test:py`. |

## Jobs

`image`: `{kind, prompt, width, height, seed, steps}`. Sizes are
rounded to the nearest multiple of 16 and held to 256 to 2048. The
answer: `{ok, kind, format, data_b64, model, licence, seed, width,
height, steps, seconds}`. The format is PNG, or JPEG when a PNG
would not fit the result limit.

`blender`: `{kind, script, args, files, put_urls, collect}`. `script`
is a path inside `/app/scripts` (the image copies
`packages/studio/three-d/engines/blender` to `/app/scripts/three-d`).
`files` are written into a work folder first; `{work}` in an arg is
that folder; every `png`, `jpg`, `exr`, `json` and `txt` the script
leaves in `<work>/<collect>` comes back, as base64 (text as text) or,
where `put_urls` names it, uploaded by PUT to that https address.
Uploads are off unless the endpoint env `STUDIO_PUT_HOSTS` lists the
host (comma separated); the host must resolve to public addresses and
redirects are not followed. Path args must start with `{work}/` and
climb nowhere; a job that names a path with `..` is refused. A
`textureDir` in a `.json` file is pointed at `/app/assets`.

A refusal or failure comes back as `{error: "..."}`, which Runpod
marks FAILED.

## Limits it keeps (Runpod docs)

- Payload: 10 MB for `/run`, 20 MB for `/runsync` [S39651]. The
  handler keeps an answer under 9 MB of base64, falls back to JPEG for
  a picture, and refuses a bigger Blender result in words, pointing at
  `put_urls`. The platform uses `/run` and polls.
- Results are kept 30 minutes after `/run` completes [S39650].
- Results must be JSON: no raw bytes [S39651].

## Volume and first start

The worker reads weights and Blender from the network volume at
`/runpod-volume` [S39654]. A user job never installs: if
`/runpod-volume/READY` is missing it fails at once with "the studio
volume is not set up", so no install is ever billed inside a picture.
The operator populates an empty volume once: set `STUDIO_ALLOW_SETUP=1`
on the endpoint, send one `{"kind": "setup"}` job, then unset it.
`setup.sh` runs under a lock, so two workers cannot collide, and skips
any step already done: Blender 5.3.1 (405,880,728 bytes, SHA-256
checked) and the Z-Image-Turbo safetensors (32.8 GB), pinned to one
Hugging Face revision (`REVISION` in `studio_jobs.py` and `setup.sh`;
a test keeps the two equal). No volume mounted means the worker
refuses in words.

Setup time is not measured: this unit ran no GPU job and holds no
Runpod key. The setup job downloads about 33 GB, is billed for it and
needs a long `executionTimeout` in its policy (a download during
cold start is billed [S39652]); later cold starts only load the weights from
the volume.
The lead measures the first run and sets the seconds per picture
ceiling from it.

## Cost model

- Compute: per second, from worker start to stop, including cold
  start and the idle wait [S39652]. The estimate uses the 24 GB PRO
  list rate, 1.34 USD per hour [S39653], times a measured seconds per
  picture (`runpodStudioSecondsPerImage`). A picture at about 6 s is
  about 0.002 USD; this figure is an arithmetic example, not a
  measurement.
- Storage: the volume, 0.07 USD per GB per month [S39654]. At 50 GB
  that is 3.50 USD a month.
- Cold start is not in `executionTime`, so the recorded cost of a
  picture is a floor.

## Tests

`npm run test:py` (job validation, handler with stand-ins). No test
touches a GPU, Blender or the network.

## Sources

Ids are in `skills/web-developer/sources.md`: S39650 send requests,
S39651 handler payload limits, S39652 Serverless pricing, S39653
pricing page, S39654 network volumes, S39655 model card, S39656
Blender 5.3.1.
