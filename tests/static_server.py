"""Serve the static export to Playwright with room for Chrome's parallel requests."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class StaticServer(ThreadingHTTPServer):
    request_queue_size = 64


if __name__ == "__main__":
    with StaticServer(("127.0.0.1", 8765), SimpleHTTPRequestHandler) as server:
        server.serve_forever()
