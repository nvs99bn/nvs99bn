"""Serve the portfolio locally with a private inbox outside the published tree."""
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from release import PAGES
import argparse
import gzip
import json
import mimetypes
import os
import threading
import uuid

ROOT = Path(__file__).resolve().parent
INBOX = ROOT.parent / "OneX-profile-private" / "Ask-Inbox"
LOCK = threading.Lock()
EXTRAS = {"work.json","site.webmanifest","llms.txt", "sitemap.xml", "examples/sync_example.py", "examples/test_sync.py", "examples/checkout.py", "examples/test_checkout.py"}


class PreviewServer(ThreadingHTTPServer):
    # A cold page load opens parallel connections for scripts, fonts and artwork.
    request_queue_size = 64


class Portfolio(BaseHTTPRequestHandler):
    def local(self):
        return self.headers.get("Host") == f"127.0.0.1:{self.server.server_port}"

    def do_GET(self):
        if not self.local():
            return self.send_error(403)
        name = urlsplit(self.path).path.lstrip("/") or "index.html"
        if name in PAGES:
            name += '.html'
        path = (ROOT / name).resolve()
        extra = path.is_relative_to(ROOT) and path.relative_to(ROOT).as_posix() in EXTRAS
        if (not path.is_relative_to(ROOT) or not path.is_file()
            or (not extra and path.parent != ROOT and not path.is_relative_to(ROOT / "assets"))
            or (not extra and path.suffix not in {".html", ".js", ".css", ".svg", ".png", ".gif", ".woff2", ".pdf", ".jpg", ".ico", ".webp"})):
            return self.send_error(404)
        content = path.read_bytes()
        if name == "index.html":
            content = content.replace(b"<head>", b'<head><meta name="local-inbox" content="/api/ask">', 1)
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8" if path.suffix in {".py", ".txt"} else mimetypes.guess_type(name)[0] or "application/octet-stream")
        self.send_header("Vary","Accept-Encoding")
        if "gzip" in self.headers.get("Accept-Encoding","") and path.suffix in {".html",".js",".css",".svg",".xml",".txt"}:
            content=gzip.compress(content,compresslevel=5)
            self.send_header("Content-Encoding","gzip")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        if self.path != "/api/ask":
            return self.send_error(404)
        if not self.local() or self.headers.get("Origin") != "http://" + self.headers["Host"]:
            return self.send_error(403)
        if self.headers.get_content_type() != "application/json":
            return self.send_error(415)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 8192:
                return self.send_error(413)
            body = json.loads(self.rfile.read(size))
            question, reply = body["question"].strip(), body["reply"].strip()
            if not 1 <= len(question) <= 1200 or len(reply) > 180:
                raise ValueError
        except (ValueError, AttributeError, KeyError, TypeError):
            return self.send_error(400)
        stamp = datetime.now(timezone.utc)
        try:
            with LOCK:
                self.server.inbox.mkdir(parents=True, exist_ok=True)
                path = self.server.inbox / (stamp.strftime("%Y-%m-%d_%H%M%S_") + uuid.uuid4().hex[:10] + ".txt")
                with path.open("x", encoding="utf-8") as out:
                    out.write(f"Received {stamp.isoformat()}\nReply to: {reply or '(none)'}\n\n{question}\n")
                    out.flush()
                    os.fsync(out.fileno())
        except OSError:
            return self.send_error(503)
        self.send_response(201)
        self.end_headers()


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--port", type=int, default=8891)
    cli.add_argument("--inbox", type=Path, default=INBOX)
    args = cli.parse_args()
    if args.inbox.resolve().is_relative_to(ROOT):
        cli.error("Choose an inbox outside the published folder.")
    with PreviewServer(("127.0.0.1", args.port), Portfolio) as server:
        server.inbox = args.inbox
        print(f"http://127.0.0.1:{args.port}/#ask   Inbox: {args.inbox}", flush=True)
        server.serve_forever()
