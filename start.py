"""Build and serve the self-contained Christmas card on loopback only."""
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from base64 import b64encode
import argparse
import webbrowser
import re

ROOT = Path(__file__).resolve().parent

def build():
    page = (ROOT / 'src/template.html').read_text(encoding='utf-8')
    def embed(match):
        name = match.group(1)
        if name == 'card.js':
            return (ROOT / 'src/card.js').read_text(encoding='utf-8')
        return b64encode((ROOT / 'assets' / name).read_bytes()).decode('ascii')
    data = re.sub(r'\{\{([a-zA-Z0-9_.-]+)\}\}', embed, page).encode('utf-8')
    (ROOT / 'index.html').write_bytes(data)
    return data

class Card(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path not in ('/', '/index.html') or self.headers.get('Host') != self.server.address:
            return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(self.server.page)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Frame-Options', 'DENY')
        self.end_headers()
        try:
            self.wfile.write(self.server.page)
        except (ConnectionResetError, BrokenPipeError):
            pass

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--build-only', action='store_true')
    parser.add_argument('--no-browser', action='store_true')
    parser.add_argument('--port', type=int, default=38761)
    args = parser.parse_args()
    data = build()
    if args.build_only:
        return
    for port in (args.port, 0):
        try:
            server = ThreadingHTTPServer(('127.0.0.1', port), Card)
            break
        except OSError:
            if not port:
                raise
    server.page = data
    server.address = '127.0.0.1:' + str(server.server_port)
    url = 'http://' + server.address + '/'
    print(url, flush=True)
    if not args.no_browser:
        webbrowser.open(url)
    with server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == '__main__':
    main()
