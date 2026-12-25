"""Validation of GPU studio jobs. Pure Python: no GPU, no network.

Kinds of job that reach the worker:

  image      {kind, prompt, width, height, seed, steps}
  blender    {kind, script, args, files, put_urls, collect}
  site-film  {kind, site_b64 | url, width, height, seconds, frames}

`validate` returns a clean copy or raises JobError with one sentence.
"""
import base64
import binascii
import ipaddress
import re
import socket
import urllib.parse

MODEL = "Tongyi-MAI/Z-Image-Turbo"
# The Hugging Face snapshot the weights are pinned to (setup.sh too).
REVISION = "f332072aa78be7aecdf3ee76d5c247082da564a6"
LICENCE = "apache-2.0"
SIZE_MIN, SIZE_MAX, STEPS_MAX = 256, 2048, 20
DEFAULT_SIZE, DEFAULT_STEPS = 1024, 9
MAX_PROMPT, MAX_ARGS, MAX_ARG = 4000, 64, 500
MAX_FILES, MAX_FILE, MAX_TOTAL = 8, 2_000_000, 6_000_000
SCRIPT_RE = re.compile(r"^[A-Za-z0-9_][A-Za-z0-9_./-]*\.py$")
NAME_RE = re.compile(r"^[A-Za-z0-9_][A-Za-z0-9_.-]{0,79}$")
DIR_RE = re.compile(r"^[A-Za-z0-9_][A-Za-z0-9_-]{0,39}$")
URL_RE = re.compile(r"^https://[^\s]{1,2000}$")
IMAGE_KEYS = {"kind", "prompt", "width", "height", "seed", "steps"}
BLENDER_KEYS = {"kind", "script", "args", "files", "put_urls", "collect"}
FILM_KEYS = {"kind", "site_b64", "url", "width", "height", "seconds",
             "frames"}
FILM_W, FILM_H = (320, 2560), (480, 1600)
FILM_SHORT, FILM_LONG = 1080, 1920  # 5ay: 1080p and 720p only
FILM_SECONDS, FILM_FRAMES = (4, 20), (4, 12)
MAX_SITE = 8_000_000  # decoded bytes of the site's tar


class JobError(ValueError):
    """A job the worker refuses; the message is safe to show."""


def _int(raw, name, lo, hi, default=None):
    v = raw.get(name, default)
    if isinstance(v, bool) or not isinstance(v, int):
        raise JobError(f"{name} must be a whole number")
    if v < lo or v > hi:
        raise JobError(f"{name} must be from {lo} to {hi}")
    return v


def round16(n):
    """Nearest multiple of 16 inside the model's size range."""
    return max(SIZE_MIN, min(SIZE_MAX, (n + 8) // 16 * 16))


def _unknown(raw, allowed):
    extra = sorted(set(raw) - allowed)
    if extra:
        raise JobError(f"unknown field: {extra[0]}")


def validate_image(raw):
    _unknown(raw, IMAGE_KEYS)
    prompt = raw.get("prompt")
    if not isinstance(prompt, str) or not prompt.strip():
        raise JobError("prompt must be a non-empty string")
    if len(prompt) > MAX_PROMPT:
        raise JobError(f"prompt is over {MAX_PROMPT} characters")
    w = _int(raw, "width", SIZE_MIN, SIZE_MAX, DEFAULT_SIZE)
    h = _int(raw, "height", SIZE_MIN, SIZE_MAX, DEFAULT_SIZE)
    return {"kind": "image", "prompt": prompt.strip(),
            "width": round16(w), "height": round16(h),
            "seed": _int(raw, "seed", 0, 2**32 - 1, 0),
            "steps": _int(raw, "steps", 1, STEPS_MAX, DEFAULT_STEPS)}


def _script(raw):
    s = raw.get("script")
    if not isinstance(s, str) or not SCRIPT_RE.match(s) or ".." in s:
        raise JobError("script must be a relative .py path with no ..")
    return s


OPT_RE = re.compile(r"^--?[A-Za-z0-9_-]+$")


def _path_ok(x):
    """No absolute path, no .. segment, no backslash; {work} only as a
    leading folder, so a script stays inside its work folder."""
    if "{work}" in x and not (x.startswith("{work}/")
                              and "{work}" not in x[7:]):
        return False
    return not (x.startswith("/") or ".." in x.split("/")
                or "\\" in x)


def _safe_arg(x):
    """The whole arg passes the path rule; in `--opt=value` form the
    option is a plain token and the value passes the rule too."""
    if x.startswith("-") and "=" in x:
        opt, value = x.split("=", 1)
        return bool(OPT_RE.match(opt)) and _path_ok(value) \
            and "{work}" not in opt
    if x.startswith("-") and ("/" in x or "{work}" in x):
        return False
    return _path_ok(x)


def _args(raw):
    a = raw.get("args", [])
    if not isinstance(a, list) or len(a) > MAX_ARGS:
        raise JobError(f"args must be a list of at most {MAX_ARGS}")
    for x in a:
        if not isinstance(x, str) or len(x) > MAX_ARG or "\0" in x:
            raise JobError("each arg must be a short string")
        if not _safe_arg(x):
            raise JobError("a path arg must stay inside {work}")
    return list(a)


def _files(raw):
    f = raw.get("files", {})
    if not isinstance(f, dict) or len(f) > MAX_FILES:
        raise JobError(f"files must be an object of at most {MAX_FILES}")
    total = 0
    for name, text in f.items():
        if not NAME_RE.match(name):
            raise JobError(f"file name {name!r} is not a plain name")
        if not isinstance(text, str) or len(text) > MAX_FILE:
            raise JobError(f"file {name} must be text under 2 MB")
        total += len(text)
    if total > MAX_TOTAL:
        raise JobError("files are over 6 MB together")
    return dict(f)


def _puts(raw):
    p = raw.get("put_urls", {})
    if not isinstance(p, dict) or len(p) > 64:
        raise JobError("put_urls must be an object of at most 64")
    for name, url in p.items():
        if not NAME_RE.match(name):
            raise JobError(f"put_urls name {name!r} is not a plain name")
        if not isinstance(url, str) or not URL_RE.match(url):
            raise JobError(f"put_urls[{name}] must be an https address")
    return dict(p)


def validate_blender(raw):
    _unknown(raw, BLENDER_KEYS)
    collect = raw.get("collect", "out")
    if not isinstance(collect, str) or not DIR_RE.match(collect):
        raise JobError("collect must be a plain folder name")
    return {"kind": "blender", "script": _script(raw),
            "args": _args(raw), "files": _files(raw),
            "put_urls": _puts(raw), "collect": collect}


def public_https(url, resolve=socket.getaddrinfo):
    """True for a plain https address on the default port whose host
    resolves only to public addresses. No login in the address."""
    try:
        u = urllib.parse.urlsplit(url)
        port = u.port
    except ValueError:
        return False
    if (u.scheme != "https" or not u.hostname or u.username
            or u.password or port not in (None, 443)):
        return False
    try:
        found = resolve(u.hostname, 443)
    except OSError:
        return False
    return bool(found) and all(
        ipaddress.ip_address(f[4][0]).is_global for f in found)


def _site(raw):
    """The decoded tar of a built site, or JobError."""
    s = raw["site_b64"]
    if not isinstance(s, str) or not s:
        raise JobError("site_b64 must be base64 text")
    if len(s) > MAX_SITE * 4 // 3 + 8:
        raise JobError("the site is over 8 MB decoded")
    try:
        data = base64.b64decode(s, validate=True)
    except (binascii.Error, ValueError):
        raise JobError("site_b64 is not valid base64") from None
    if not data or len(data) > MAX_SITE:
        raise JobError("the site must be from 1 byte to 8 MB decoded")
    return data


def validate_site_film(raw, resolve=socket.getaddrinfo):
    """Exactly one of site_b64 (a gzip tar of a built site) or url (a
    public https page), plus the film's size, length and stills."""
    _unknown(raw, FILM_KEYS)
    if ("site_b64" in raw) == ("url" in raw):
        raise JobError("give exactly one of site_b64 or url")
    job = {"kind": "site-film", "site": None, "url": None,
           "width": _int(raw, "width", *FILM_W),
           "height": _int(raw, "height", *FILM_H),
           "seconds": _int(raw, "seconds", *FILM_SECONDS),
           "frames": _int(raw, "frames", *FILM_FRAMES)}
    w, h = job["width"], job["height"]
    if min(w, h) > FILM_SHORT or max(w, h) > FILM_LONG:
        raise JobError(f"a {w}x{h} film is not made: films are made in "
                       "1080p or 720p only; nothing was spent")
    if "site_b64" in raw:
        job["site"] = _site(raw)
        return job
    url = raw["url"]
    if not isinstance(url, str) or not URL_RE.match(url):
        raise JobError("url must be an https address")
    if not public_https(url, resolve):
        raise JobError("url must be https on a public address")
    job["url"] = url
    return job


def validate(raw, resolve=socket.getaddrinfo):
    """A clean copy of a job's input, or JobError."""
    if not isinstance(raw, dict):
        raise JobError("the job input must be an object")
    kind = raw.get("kind")
    if kind == "image":
        return validate_image(raw)
    if kind == "blender":
        return validate_blender(raw)
    if kind == "site-film":
        return validate_site_film(raw, resolve)
    if kind == "setup":
        _unknown(raw, {"kind"})
        return {"kind": "setup"}
    raise JobError("kind must be image, blender, site-film or setup")
