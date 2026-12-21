"""Serve the static export to Playwright with room for Chrome's parallel requests."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from release import LIBRARY, FEEDS
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class PagesHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        key = self.path.split('?')[0].lstrip('/').removesuffix('.html')+'.html'
        resource = self.path.split('?')[0].lstrip('/')
        if resource in FEEDS:
            body = FEEDS[resource]
            self.send_response(200)
            self.send_header('Content-Type','application/rss+xml; charset=utf-8')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if key not in LIBRARY:
            return super().do_GET()
        body = LIBRARY[key]
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def translate_path(self, path):
        name = super().translate_path(path)
        if not Path(name).suffix and Path(name + '.html').is_file():
            return name + '.html'
        return name


class StaticServer(ThreadingHTTPServer):
    request_queue_size = 64


if __name__ == "__main__":
    with StaticServer(("127.0.0.1", 8765), PagesHandler) as server:
        server.serve_forever()
