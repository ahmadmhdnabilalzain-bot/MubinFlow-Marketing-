"""The `site-film` job: scroll a page top to bottom on a real GPU and
record it.

A built site (a tar the job carries) is served on 127.0.0.1; a public
page is opened by its https address. Headless Chromium runs with GPU
flags, Playwright records the video, and a few JPEG stills are taken
on the way. WebGL's unmasked renderer says which GPU drew it: `gpu`
is false for SwiftShader, llvmpipe or no WebGL at all, so a film
never claims a GPU it did not use.

Chromium flags (Chromium GPU docs, Playwright for Python docs): the
headless shell has no display, so ANGLE draws on Vulkan without a
surface (`--use-angle=vulkan`, `--disable-vulkan-surface`) and the
page rasterises on the GPU. NVIDIA's Vulkan driver reaches the
container only with the `graphics` driver capability (Dockerfile). If
Vulkan gives a software renderer the worker tries ANGLE on EGL next
and keeps the first backend that reports a real GPU. None of this has
run on a GPU yet; `gpu` in the answer is the proof or the refusal.
"""
import base64
import os
import re
import shutil
import subprocess
import tempfile
import time
import urllib.parse
from pathlib import Path

import site_tar
from studio_jobs import public_https

RESULT_LIMIT = 9_000_000
SOFTWARE = re.compile(r"swiftshader|llvmpipe|softpipe|software|"
                      r"microsoft basic", re.I)
BASE_FLAGS = ["--no-sandbox", "--enable-gpu-rasterization",
              "--ignore-gpu-blocklist", "--enable-zero-copy",
              "--use-gl=angle", "--disable-vulkan-surface",
              "--hide-scrollbars", "--mute-audio"]
BACKENDS = {
    "vulkan": ["--use-angle=vulkan",
               "--enable-features=Vulkan,DefaultANGLEVulkan,"
               "VulkanFromANGLE"],
    "egl": ["--use-angle=gl-egl"],
}
RENDERER_JS = """() => {
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  if (!gl) return '';
  const x = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL
                                    : gl.RENDERER) || '');
}"""
SCROLL_JS = """(ms) => {
  const top = () => Math.max(0, document.documentElement.scrollHeight
    - window.innerHeight);
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms);
    window.scrollTo(0, top() * k);
    if (k < 1) requestAnimationFrame(step);
  };
  window.scrollTo(0, 0);
  requestAnimationFrame(step);
}"""


class FilmRefused(RuntimeError):
    """A film the worker cannot deliver; the message is safe to show."""


def is_gpu(renderer):
    """True when WebGL named a hardware renderer."""
    return bool(renderer and renderer.strip()
                and not SOFTWARE.search(renderer))


def still_times(seconds, frames):
    """Seconds after the scroll starts for each still, from the top of
    the page to the bottom, evenly spaced."""
    return [round(seconds * i / (frames - 1), 3) for i in range(frames)]


def request_ok(url, port, remote, resolve, cache):
    """May the page fetch this address? Local pages: their own server.
    Anywhere: https on a public address, resolved once."""
    u = urllib.parse.urlsplit(url)
    if u.scheme in ("data", "blob", "about"):
        return True
    if (u.scheme == "http" and u.hostname == "127.0.0.1"
            and u.port == port):
        return not remote
    if u.scheme not in ("https", "wss") or not u.hostname:
        return False
    host = u.hostname
    if host not in cache:
        cache[host] = public_https(f"https://{host}/", resolve)
    return cache[host]


def _guard(page_ctx, port, remote, resolve):
    cache = {}

    def check(route):
        if request_ok(route.request.url, port, remote, resolve, cache):
            route.continue_()
        else:
            route.abort("blockedbyclient")
    page_ctx.route("**/*", check)


def _launch(pw, backend):
    """Chromium from Playwright's own install, or the binary named by
    STUDIO_CHROMIUM (for a machine with another build)."""
    exe = os.environ.get("STUDIO_CHROMIUM") or None
    return pw.chromium.launch(executable_path=exe,
                              args=BASE_FLAGS + BACKENDS[backend])


def pick_backend(pw, order=("vulkan", "egl")):
    """The first backend whose WebGL reports a GPU; else the first
    that gives any renderer at all; else the first named."""
    fallback = None
    for name in order:
        try:
            b = _launch(pw, name)
            try:
                page = b.new_page()
                page.goto("about:blank")
                r = page.evaluate(RENDERER_JS)
            finally:
                b.close()
        except Exception:  # a backend that will not start is skipped
            continue
        if is_gpu(r):
            return name
        fallback = fallback or name
    return fallback or order[0]


def _stills(page, cdp, seconds, frames, t0):
    """JPEG stills at their times. The raw DevTools capture is used:
    Playwright's own screenshot returns blank tiles while a page is
    still scrolling (seen with SwiftShader in a smoke run)."""
    out = []
    for at in still_times(seconds, frames):
        wait = t0 + at - time.monotonic()
        if wait > 0:
            page.wait_for_timeout(wait * 1000)
        shot = cdp.send("Page.captureScreenshot", {
            "format": "jpeg", "quality": 80, "fromSurface": True})
        out.append(base64.b64decode(shot["data"]))
    return out


def record(job, target, port, work, pw, resolve):
    """Open `target`, scroll and record. Returns (video_path, stills,
    renderer)."""
    w, h, secs = job["width"], job["height"], job["seconds"]
    browser = _launch(pw, pick_backend(pw))
    try:
        ctx = browser.new_context(
            viewport={"width": w, "height": h},
            service_workers="block",
            record_video_dir=str(work), record_video_size={
                "width": w, "height": h})
        _guard(ctx, port, job["url"] is not None, resolve)
        page = ctx.new_page()
        page.goto(target, wait_until="load", timeout=45_000)
        page.wait_for_timeout(1500)  # first paint and intro motion
        renderer = page.evaluate(RENDERER_JS)
        cdp = ctx.new_cdp_session(page)
        t0 = time.monotonic()
        page.evaluate(SCROLL_JS, secs * 1000)
        stills = _stills(page, cdp, secs, job["frames"], t0)
        page.wait_for_timeout(500)
        video = page.video
        ctx.close()
        out = Path(work) / "film.webm"
        video.save_as(str(out))  # waits until the file is finished
        return out, stills, renderer
    finally:
        browser.close()


def _ffmpeg():
    return shutil.which("ffmpeg")


def shrink(path, budget, run=subprocess.run, ffmpeg=_ffmpeg):
    """The video's bytes, re-encoded at a lower bitrate until they fit
    `budget` bytes of base64; FilmRefused when ffmpeg is missing or
    even the lowest rate is too big."""
    data = Path(path).read_bytes()
    if len(data) * 4 // 3 <= budget:
        return data
    exe = ffmpeg()
    if not exe:
        raise FilmRefused(_big())
    for kbps in (600, 300, 150):
        out = Path(path).with_suffix(f".{kbps}.webm")
        r = run([exe, "-y", "-i", str(path), "-an", "-c:v", "libvpx",
                 "-b:v", f"{kbps}k", str(out)], capture_output=True,
                timeout=300)
        if r.returncode == 0 and out.is_file():
            data = out.read_bytes()
            if len(data) * 4 // 3 <= budget:
                return data
    raise FilmRefused(_big())


def _big():
    return ("the film does not fit the 9 MB answer limit even at a low "
            "bitrate: ask for a shorter or smaller film; site-film has "
            "no put_urls, so a long film cannot be delivered")


def answer(job, video, stills, renderer):
    """The result object; FilmRefused when it is over the limit."""
    frames = [base64.b64encode(s).decode("ascii") for s in stills]
    v = base64.b64encode(video).decode("ascii")
    if len(v) + sum(map(len, frames)) > RESULT_LIMIT:
        raise FilmRefused(_big())
    return {"ok": True, "kind": "site-film", "width": job["width"],
            "height": job["height"], "seconds": job["seconds"],
            "video_b64": v, "frames_b64": frames, "renderer": renderer,
            "gpu": is_gpu(renderer)}


def run_film(job, resolve=None, recorder=record, playwright=None):
    """Run one validated site-film job inside a temp folder."""
    import socket
    resolve = resolve or socket.getaddrinfo
    with tempfile.TemporaryDirectory(prefix="film-") as tmp:
        site, video_dir = Path(tmp) / "site", Path(tmp) / "video"
        site.mkdir()
        video_dir.mkdir()
        server = None
        try:
            if job["site"] is not None:
                try:
                    site_tar.extract_site(job["site"], site)
                except site_tar.TarRefused as e:
                    raise FilmRefused(str(e)) from None
                server, port = site_tar.serve(site)
                target = f"http://127.0.0.1:{port}/"
            else:
                port, target = 0, job["url"]
            path, stills, renderer = _record(job, target, port, video_dir,
                                             resolve, recorder, playwright)
            budget = RESULT_LIMIT - sum(len(s) * 4 // 3 for s in stills)
            return answer(job, shrink(path, budget), stills, renderer)
        finally:
            if server:
                server.shutdown()
                server.server_close()


def _record(job, target, port, video_dir, resolve, recorder, playwright):
    if playwright is not None:
        return recorder(job, target, port, video_dir, playwright, resolve)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        return recorder(job, target, port, video_dir, pw, resolve)
