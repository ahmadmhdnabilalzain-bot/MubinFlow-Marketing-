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
| `site_film.py` | The `site-film` job: Chromium on the GPU, a scroll film. |
| `egress.py` | The film's egress proxy and request guards. |
| `site_tar.py` | Safe unpacking of a built site's tar; local server. |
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
that folder; every `png`, `jpg`, `exr`, `json`, `txt` and `glb` the script
leaves in `<work>/<collect>`
comes back, as base64 (text as text; a `.glb` model is kind
`binary`, at most 20 MB, refused in words above that) or,
where `put_urls` names it, uploaded by PUT to that https address.
Uploads are off unless the endpoint env `STUDIO_PUT_HOSTS` lists the
host (comma separated); the host must resolve to public addresses and
redirects are not followed. Path args must start with `{work}/` and
climb nowhere; a job that names a path with `..` is refused. A
`textureDir` in a `.json` file is pointed at `/app/assets`.

`site-film`: `{kind, site_b64 | url, width, height, seconds, frames}`,
exactly one of `site_b64` (base64 of a gzip tar of a built site, at most
8 MB decoded) or `url` (https on the default port, no login, resolving
only to public addresses). `width` 320 to 2560, `height` 480 to 1600,
`seconds` 4 to 20, `frames` 4 to 12; all four are required. The worker
unpacks the tar into a temp folder (plain files and folders only: no
absolute path, no `..`, no link, no device; at most 5000 entries and
64 MB unpacked), serves it on `127.0.0.1` at a free port, opens it in
headless Chromium with a viewport of `width` x `height`, scrolls from
top to bottom evenly over `seconds` (`window.scrollTo` driven by
`requestAnimationFrame`), records a webm with Playwright and takes
`frames` JPEG stills (quality 80) from the top to the bottom. The
answer: `{ok, kind, width, height, seconds, video_b64, frames_b64,
renderer, gpu}`. `renderer` is WebGL's unmasked renderer; `gpu` is
false for SwiftShader, llvmpipe, other software names or no WebGL, so a
film never claims a GPU it did not use. The page may fetch only its
own server or public https addresses; anything else is blocked. This
job needs no weights: it skips the volume check. A film that will not
fit the 9 MB answer limit is re-encoded at lower bitrates (600, 300,
150 kbit/s, with `ffmpeg`) and, if still too big, refused in words:
`site-film` carries no `put_urls`, so ask for a shorter or smaller
film. Node client: `packages/media-gen/src/runpod-studio-film.ts`
(`filmSite`).

Chromium flags: `--use-gl=angle --use-angle=vulkan
--enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE
--disable-vulkan-surface --enable-gpu-rasterization
--ignore-gpu-blocklist --no-sandbox`. The Vulkan backend needs the
NVIDIA `graphics` driver capability (the Dockerfile sets
`NVIDIA_DRIVER_CAPABILITIES=all`). Before a film the worker starts
Chromium on `vulkan`, then on ANGLE `gl-egl`, and uses the first whose
WebGL reports a hardware renderer. `STUDIO_CHROMIUM` names another
Chromium binary if one is wanted.

**Not yet run on a GPU.** The image is built later by the lead; this
unit could not build it. The recording path was run once against a
local page on a machine with no GPU: the film and four stills came
back, the stills moved from top to bottom, and `gpu` was false with
the renderer "SwiftShader". Whether the Vulkan flags give a real GPU
on a Runpod worker is settled by the first film: its `renderer` and
`gpu` say. A page that loads over `url` can in principle reach a host
Service workers are blocked.

**Egress is enforced below the browser** (`egress.py`). Each film
starts a small filtering proxy on 127.0.0.1 (standard library only)
and launches Chromium with `--proxy-server` and
`--proxy-bypass-list=<-loopback>`, so every connection, redirect hop,
WebSocket and worker request goes through it. The proxy allows only
(a) the job's own site server port on 127.0.0.1 (site jobs only) and
(b) a public host, which the proxy resolves itself: every answer must
be a global address (loopback, RFC1918, 169.254/16, CGNAT 100.64/10,
multicast, reserved, ::1, fc00::/7, fe80::/10, IPv4-mapped and NAT64
forms are refused), and it connects to the exact address it checked,
so there is no second lookup to rebind. CONNECT (https, wss) is
allowed to port 443, plain http to port 80. A refused connection
gets `403`. As extra layers the page context keeps `request_ok` and
refuses WebSockets to hosts that are not allowed
(`route_web_socket`). Each blocked request or hop is listed in the
answer's `notes`, never a crash; a blocked first page is a refusal.
Chromium still runs with `--no-sandbox` as root in the container
(Runpod gives no user namespaces). The worker holds no secrets beyond
the endpoint's own environment. Tests: `test_egress.py`.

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

`npm run test:py` (job validation, handler with stand-ins, safe
unpacking, the film answer, the answer budget). No test touches a GPU,
Blender, a browser or the network (the unpack test serves on
`127.0.0.1` only). The Node client: `npx vitest run
tests/runpod-studio-film.test.ts` in `packages/media-gen`.

## Sources

Ids are in `skills/web-developer/sources.md`: S39650 send requests,
S39651 handler payload limits, S39652 Serverless pricing, S39653
pricing page, S39654 network volumes, S39655 model card, S39656
Blender 5.3.1.
