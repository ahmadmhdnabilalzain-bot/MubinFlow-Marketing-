import http.server, os, sys
TOKEN = os.environ['TOKEN']; ROOT = '/srv/pub'
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def do_GET(s):
        if not s.path.startswith('/' + TOKEN + '/') or s.path.endswith('/') : s.send_error(404); return
        super().do_GET()
    def log_message(s, *a): pass
http.server.ThreadingHTTPServer(('0.0.0.0', 8000), H).serve_forever()
