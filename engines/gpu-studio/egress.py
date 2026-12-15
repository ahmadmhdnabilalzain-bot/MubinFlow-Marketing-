"""Network egress for the `site-film` job, enforced below Chromium.

Chromium opens pages that are not trusted. Route handlers miss
redirect hops, WebSockets and a second DNS lookup (rebinding), so
every connection goes through a small filtering proxy started per job
on 127.0.0.1 (`--proxy-server`, `--proxy-bypass-list=<-loopback>`).

The proxy allows two things only: the job's own site server on
127.0.0.1, and a public host that the proxy itself resolved. All
answers must be global addresses, and it connects to the exact
address it validated, so there is no second lookup to rebind.
Anything else gets `403` and is listed in `Egress.blocked`.
"""
import ipaddress
import select
import socket
import socketserver
import threading
import urllib.parse

from studio_jobs import public_https

NETS = [ipaddress.ip_network(n) for n in (
    "0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8",
    "169.254.0.0/16", "172.16.0.0/12", "192.0.0.0/24", "192.168.0.0/16",
    "198.18.0.0/15", "224.0.0.0/4", "240.0.0.0/4", "::/128", "::1/128",
    "64:ff9b::/96", "fc00::/7", "fe80::/10", "ff00::/8")]
MAX_NOTES = 20
MAX_HEAD = 65_536
IDLE = 60


def is_public_ip(text):
    """True only for a global unicast address. IPv4-mapped forms are
    judged by the IPv4 address inside."""
    try:
        ip = ipaddress.ip_address(text.split("%")[0])
    except ValueError:
        return False
    if ip.version == 6 and ip.ipv4_mapped:
        ip = ip.ipv4_mapped
    return ip.is_global and not any(ip in n for n in NETS
                                    if n.version == ip.version)


def validated_address(host, port, resolve):
    """One address for `host`, or None unless every answer is public.
    The caller connects to this address, never to the name. An IP
    literal is judged as it stands, with no lookup."""
    try:
        ipaddress.ip_address(host)
        return host if is_public_ip(host) else None
    except ValueError:
        pass
    try:
        found = resolve(host, port)
    except OSError:
        return None
    addrs = [f[4][0] for f in found]
    if not addrs or not all(is_public_ip(a) for a in addrs):
        return None
    return addrs[0]


def request_ok(url, port, remote, resolve, cache):
    """May the page ask for this URL? Layer two, after the proxy: the
    own server, or https/wss on a public address."""
    u = urllib.parse.urlsplit(url)
    if u.scheme in ("data", "blob", "about"):
        return True
    if (u.scheme in ("http", "ws") and u.hostname == "127.0.0.1"
            and u.port == port):
        return not remote
    if u.scheme not in ("https", "wss") or not u.hostname:
        return False
    host = u.hostname
    if host not in cache:
        cache[host] = public_https(f"https://{host}/", resolve)
    return cache[host]


def guard(ctx, port, remote, resolve, notes):
    """Route and WebSocket guards on a browser context; a refusal is
    added to `notes`, never raised."""
    cache = {}

    def note(url):
        if len(notes) < MAX_NOTES:
            notes.append(f"blocked request: {url[:120]}")

    def check(route):
        if request_ok(route.request.url, port, remote, resolve, cache):
            route.continue_()
        else:
            note(route.request.url)
            route.abort("blockedbyclient")

    def check_ws(ws):
        if request_ok(ws.url, port, remote, resolve, cache):
            ws.connect_to_server()
        else:
            note(ws.url)
            ws.close(code=1008, reason="blocked")
    ctx.route("**/*", check)
    ctx.route_web_socket("**/*", check_ws)


class _Handler(socketserver.BaseRequestHandler):
    def handle(self):
        try:
            self.request.settimeout(IDLE)
            head, rest = _read_head(self.request)
            self.server.egress.serve(self.request, head, rest)
        except (OSError, ValueError):
            pass


def _read_head(sock):
    data = b""
    while b"\r\n\r\n" not in data:
        chunk = sock.recv(8192)
        if not chunk or len(data) > MAX_HEAD:
            raise ValueError("bad request head")
        data += chunk
    head, _, rest = data.partition(b"\r\n\r\n")
    return head.decode("latin-1"), rest


def _pipe(a, b):
    """Copy bytes both ways until either side closes or idles."""
    socks = [a, b]
    while True:
        ready, _, _ = select.select(socks, [], [], IDLE)
        if not ready:
            return
        for s in ready:
            data = s.recv(65536)
            if not data:
                return
            (b if s is a else a).sendall(data)


class Egress:
    """The per-job proxy. Use as a context manager; `url` is the
    address for `--proxy-server`."""

    def __init__(self, site_port, remote, resolve=socket.getaddrinfo,
                 connect=socket.create_connection):
        self.site_port, self.remote = site_port, remote
        self.resolve, self.connect = resolve, connect
        self.blocked, self._lock = [], threading.Lock()
        self._srv = socketserver.ThreadingTCPServer(
            ("127.0.0.1", 0), _Handler)
        self._srv.daemon_threads = True
        self._srv.egress = self
        self.port = self._srv.server_address[1]
        self.url = f"http://127.0.0.1:{self.port}"

    def __enter__(self):
        threading.Thread(target=self._srv.serve_forever,
                         daemon=True).start()
        return self

    def __exit__(self, *exc):
        self._srv.shutdown()
        self._srv.server_close()

    def flags(self):
        return [f"--proxy-server={self.url}",
                "--proxy-bypass-list=<-loopback>",
                "--force-webrtc-ip-handling-policy="
                "disable_non_proxied_udp"]

    def notes(self):
        with self._lock:
            return list(self.blocked)

    def _refuse(self, sock, what):
        with self._lock:
            note = f"blocked connection: {what[:120]}"
            if note not in self.blocked and len(self.blocked) < MAX_NOTES:
                self.blocked.append(note)
        sock.sendall(b"HTTP/1.1 403 Forbidden\r\nConnection: close\r\n"
                     b"Content-Length: 0\r\n\r\n")

    def target(self, host, port, tls):
        """The (ip, port) to connect to, or None when refused."""
        if host == "127.0.0.1" and port == self.site_port:
            return None if self.remote else (host, port)
        if port != (443 if tls else 80):
            return None
        ip = validated_address(host, port, self.resolve)
        return (ip, port) if ip else None

    def serve(self, sock, head, rest):
        lines = head.split("\r\n")
        method, target, _ = (lines[0].split(" ", 2) + ["", ""])[:3]
        if method.upper() == "CONNECT":
            host, _, p = target.rpartition(":")
            self._tunnel(sock, host.strip("[]"), p, rest)
        else:
            self._forward(sock, method, target, lines[1:], rest)

    def _open(self, sock, host, port, tls):
        try:
            addr = self.target(host, int(port), tls)
        except ValueError:
            addr = None
        if addr is None:
            self._refuse(sock, f"{host}:{port}")
            return None
        try:
            up = self.connect(addr, timeout=15)
        except OSError:
            sock.sendall(b"HTTP/1.1 502 Bad Gateway\r\n"
                         b"Content-Length: 0\r\n\r\n")
            return None
        up.settimeout(IDLE)
        return up

    def _tunnel(self, sock, host, port, rest):
        up = self._open(sock, host, port, tls=True)
        if up is None:
            return
        with up:
            sock.sendall(b"HTTP/1.1 200 Connection established\r\n\r\n")
            if rest:
                up.sendall(rest)
            _pipe(sock, up)

    def _forward(self, sock, method, target, headers, rest):
        u = urllib.parse.urlsplit(target)
        if u.scheme != "http" or not u.hostname:
            return self._refuse(sock, target)
        up = self._open(sock, u.hostname, u.port or 80, tls=False)
        if up is None:
            return
        path = (u.path or "/") + (f"?{u.query}" if u.query else "")
        keep = [h for h in headers if h and h.split(":", 1)[0].lower()
                not in ("proxy-connection", "connection")]
        req = "\r\n".join([f"{method} {path} HTTP/1.1", *keep,
                           "Connection: close", "", ""])
        with up:
            up.sendall(req.encode("latin-1") + rest)
            _pipe(sock, up)
