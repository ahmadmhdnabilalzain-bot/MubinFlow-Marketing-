"""Tests for the egress proxy: no network and no browser needed."""
import socket
import threading
import unittest

import egress


def answer(*ips):
    return lambda host, port: [(2, 1, 6, "", (ip, port)) for ip in ips]


def ask(proxy, raw):
    """Send `raw` to the proxy; return everything it sends back."""
    with socket.create_connection(("127.0.0.1", proxy.port), 5) as s:
        s.sendall(raw)
        out = b""
        while True:
            chunk = s.recv(4096)
            if not chunk:
                return out
            out += chunk
            if b"\r\n\r\n" in out and b" 403 " in out:
                return out


class Classify(unittest.TestCase):
    def test_private_and_special_ranges_are_refused(self):
        for ip in ("127.0.0.1", "10.1.2.3", "172.16.0.1",
                   "172.31.255.255", "192.168.1.1", "169.254.169.254",
                   "100.64.0.1", "100.127.255.254", "224.0.0.1",
                   "0.0.0.0", "240.0.0.1", "::1", "::", "fc00::1",
                   "fd12::1", "fe80::1", "ff02::1", "::ffff:10.0.0.1",
                   "::ffff:127.0.0.1", "::ffff:169.254.169.254",
                   "64:ff9b::a00:1", "not-an-ip", ""):
            self.assertFalse(egress.is_public_ip(ip), ip)

    def test_global_addresses_pass(self):
        for ip in ("93.184.216.34", "8.8.8.8", "172.32.0.1",
                   "100.128.0.1", "2606:2800:220:1::1",
                   "::ffff:8.8.8.8"):
            self.assertTrue(egress.is_public_ip(ip), ip)

    def test_one_private_answer_spoils_the_name(self):
        r = egress.validated_address
        self.assertEqual(r("a", 443, answer("8.8.8.8")), "8.8.8.8")
        self.assertIsNone(r("a", 443, answer("8.8.8.8", "10.0.0.1")))
        self.assertIsNone(r("a", 443, answer()))

    def test_unresolvable_is_refused(self):
        def boom(host, port):
            raise socket.gaierror("no")
        self.assertIsNone(egress.validated_address("a", 443, boom))


class Fake:
    """A connect() that records addresses and returns a closed pair."""
    def __init__(self):
        self.addrs = []

    def __call__(self, addr, timeout=None):
        self.addrs.append(addr)
        a, b = socket.socketpair()
        b.close()
        return a


class Proxy(unittest.TestCase):
    def run_proxy(self, resolve, site_port=0, remote=True):
        self.fake = Fake()
        p = egress.Egress(site_port, remote, resolve, self.fake)
        p.__enter__()
        self.addCleanup(p.__exit__)
        return p

    def test_plain_http_to_private_target_is_refused(self):
        p = self.run_proxy(answer("10.0.0.5"))
        out = ask(p, b"GET http://intranet.example/x HTTP/1.1\r\n"
                     b"Host: intranet.example\r\n\r\n")
        self.assertIn(b" 403 ", out)
        self.assertEqual(self.fake.addrs, [])
        self.assertIn("intranet.example:80", p.notes()[0])

    def test_redirect_to_private_address_is_refused(self):
        # a redirect makes the browser ask the proxy for the new URL
        p = self.run_proxy(answer("8.8.8.8"))
        out = ask(p, b"GET http://169.254.169.254/latest HTTP/1.1\r\n"
                     b"Host: 169.254.169.254\r\n\r\n")
        self.assertIn(b" 403 ", out)
        self.assertEqual(self.fake.addrs, [])

    def test_redirect_hop_from_the_own_site_is_refused(self):
        srv = socket.socket()
        srv.bind(("127.0.0.1", 0))
        srv.listen(1)
        self.addCleanup(srv.close)
        port = srv.getsockname()[1]

        def site():
            c, _ = srv.accept()
            c.recv(4096)
            c.sendall(b"HTTP/1.1 302 Found\r\nLocation: "
                      b"http://10.0.0.9/admin\r\n\r\n")
            c.close()
        threading.Thread(target=site, daemon=True).start()
        p = egress.Egress(port, False, answer("8.8.8.8"))
        with p:
            first = ask(p, f"GET http://127.0.0.1:{port}/ HTTP/1.1\r\n"
                           f"Host: 127.0.0.1\r\n\r\n".encode())
            self.assertIn(b"Location: http://10.0.0.9/admin", first)
            hop = ask(p, b"GET http://10.0.0.9/admin HTTP/1.1\r\n"
                         b"Host: 10.0.0.9\r\n\r\n")
        self.assertIn(b" 403 ", hop)
        self.assertIn("10.0.0.9:80", p.notes()[0])

    def test_connect_to_host_resolving_private_is_refused(self):
        p = self.run_proxy(answer("192.168.1.10"))
        out = ask(p, b"CONNECT sneaky.example:443 HTTP/1.1\r\n\r\n")
        self.assertIn(b" 403 ", out)
        self.assertEqual(self.fake.addrs, [])

    def test_connect_to_other_ports_and_loopback_is_refused(self):
        p = self.run_proxy(answer("8.8.8.8"), site_port=9000)
        for t in (b"pub.example:22", b"127.0.0.1:443", b"[::1]:443",
                  b"127.0.0.1:9001", b"localhost:9000"):
            out = ask(p, b"CONNECT " + t + b" HTTP/1.1\r\n\r\n")
            self.assertIn(b" 403 ", out, t)
        self.assertEqual(self.fake.addrs, [])

    def test_connect_to_public_host_is_allowed(self):
        p = self.run_proxy(answer("93.184.216.34"))
        out = ask(p, b"CONNECT ok.example:443 HTTP/1.1\r\n\r\n")
        self.assertIn(b" 200 ", out)
        self.assertEqual(self.fake.addrs, [("93.184.216.34", 443)])

    def test_own_site_port_is_allowed_for_site_jobs_only(self):
        p = self.run_proxy(answer("8.8.8.8"), site_port=9000,
                           remote=False)
        ask(p, b"CONNECT 127.0.0.1:9000 HTTP/1.1\r\n\r\n")
        self.assertEqual(self.fake.addrs, [("127.0.0.1", 9000)])
        q = self.run_proxy(answer("8.8.8.8"), site_port=9000)
        out = ask(q, b"CONNECT 127.0.0.1:9000 HTTP/1.1\r\n\r\n")
        self.assertIn(b" 403 ", out)

    def test_rebinding_connects_to_the_validated_address(self):
        calls = []

        def rebinding(host, port):
            calls.append(host)
            ip = "93.184.216.34" if len(calls) == 1 else "10.0.0.1"
            return [(2, 1, 6, "", (ip, port))]
        p = self.run_proxy(rebinding)
        ask(p, b"CONNECT evil.example:443 HTTP/1.1\r\n\r\n")
        self.assertEqual(self.fake.addrs, [("93.184.216.34", 443)])
        self.assertEqual(len(calls), 1)  # no second lookup

    def test_flags_send_loopback_through_the_proxy(self):
        p = self.run_proxy(answer("8.8.8.8"))
        self.assertIn(f"--proxy-server=http://127.0.0.1:{p.port}",
                      p.flags())
        self.assertIn("--proxy-bypass-list=<-loopback>", p.flags())

    def test_notes_are_capped_and_not_repeated(self):
        p = self.run_proxy(answer("10.0.0.1"))
        for i in range(30):
            ask(p, f"CONNECT h{i}.example:443 HTTP/1.1\r\n\r\n".encode())
        ask(p, b"CONNECT h0.example:443 HTTP/1.1\r\n\r\n")
        self.assertEqual(len(p.notes()), egress.MAX_NOTES)
        self.assertEqual(len(set(p.notes())), egress.MAX_NOTES)


class Layer(unittest.TestCase):
    def test_websocket_urls_follow_the_same_rule(self):
        pub = answer("93.184.216.34")
        priv = answer("10.0.0.1")
        ok = egress.request_ok
        self.assertTrue(ok("wss://live.example/s", 9, True, pub, {}))
        self.assertFalse(ok("wss://live.example/s", 9, True, priv, {}))
        self.assertFalse(ok("ws://live.example/s", 9, True, pub, {}))
        self.assertTrue(ok("ws://127.0.0.1:9/s", 9, False, pub, {}))
        self.assertFalse(ok("ws://127.0.0.1:9/s", 9, True, pub, {}))

    def test_guard_notes_a_blocked_websocket_and_does_not_raise(self):
        class Ctx:
            def route(self, pat, fn):
                self.http = fn

            def route_web_socket(self, pat, fn):
                self.ws = fn

        class Ws:
            url = "ws://10.0.0.1/x"
            closed = None

            def close(self, code, reason):
                self.closed = code
        ctx, notes = Ctx(), []
        egress.guard(ctx, 9, True, answer("8.8.8.8"), notes)
        ws = Ws()
        ctx.ws(ws)
        self.assertEqual(ws.closed, 1008)
        self.assertEqual(notes, ["blocked request: ws://10.0.0.1/x"])


if __name__ == "__main__":
    unittest.main()
