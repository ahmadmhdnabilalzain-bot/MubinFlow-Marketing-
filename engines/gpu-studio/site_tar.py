"""Safe unpacking of a built site's tar, and a local server for it.

The tar comes from a caller, so nothing is trusted: only plain files
and folders are written, one at a time, each path checked to stay
inside the target folder. No links, no devices, no absolute paths, no
`..`. The count and the unpacked size are capped, so a small tar
cannot grow into a disk-filling bomb.
"""
import functools
import http.server
import io
import tarfile
import threading
from pathlib import Path, PurePosixPath

MAX_MEMBERS = 5000
MAX_UNPACKED = 64_000_000
CHUNK = 1 << 16


class TarRefused(ValueError):
    """The tar is not a safe site; the message is safe to show."""


def _member_path(name):
    """The relative path of a member, or TarRefused."""
    if not name or "\\" in name or "\0" in name or name.startswith("/"):
        raise TarRefused(f"the tar holds an unsafe path: {name[:60]!r}")
    parts = [p for p in PurePosixPath(name).parts if p != "."]
    if ".." in parts or not parts:
        raise TarRefused(f"the tar holds an unsafe path: {name[:60]!r}")
    return Path(*parts)


def _copy(src, dst, room):
    """Copy a member's bytes, never more than `room`; returns used."""
    used = 0
    with open(dst, "wb") as out:
        while chunk := src.read(CHUNK):
            used += len(chunk)
            if used > room:
                raise TarRefused("the unpacked site is over 64 MB")
            out.write(chunk)
    return used


def extract_site(data, dest):
    """Unpack a gzip tar into `dest`; returns the number of files."""
    base = Path(dest).resolve()
    count = total = 0
    try:
        tar = tarfile.open(fileobj=io.BytesIO(data), mode="r:gz")
    except (tarfile.TarError, OSError, EOFError):
        raise TarRefused("site_b64 is not a gzip tar") from None
    with tar:
        for m in tar:
            count += 1
            if count > MAX_MEMBERS:
                raise TarRefused("the tar holds over 5000 entries")
            if not (m.isfile() or m.isdir()):
                raise TarRefused("the tar holds a link or a device: "
                                 f"{m.name[:60]!r}")
            if m.isdir() and m.name.rstrip("/") == ".":
                continue  # `tar -C site .` lists the folder itself
            target = (base / _member_path(m.name)).resolve()
            if base not in target.parents:
                raise TarRefused("the tar writes outside its folder")
            if m.isdir():
                target.mkdir(parents=True, exist_ok=True)
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            total += _copy(tar.extractfile(m), target,
                           MAX_UNPACKED - total)
    return count


class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(folder):
    """Serve `folder` on 127.0.0.1 at a free port. Returns (server,
    port); the caller calls `server.shutdown()`."""
    handler = functools.partial(_Quiet, directory=str(folder))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, server.server_address[1]
