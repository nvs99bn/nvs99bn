"""Serve the static export to Playwright with room for Chrome's parallel requests."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class PagesHandler(SimpleHTTPRequestHandler):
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
