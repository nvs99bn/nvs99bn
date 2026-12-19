import json
import tempfile
import threading
import unittest
from http.client import HTTPConnection
from pathlib import Path
from preview import Portfolio, PreviewServer


class InboxTest(unittest.TestCase):
    def test_local_delivery(self):
        with tempfile.TemporaryDirectory() as tmp, PreviewServer(("127.0.0.1",0),Portfolio) as server:
            server.inbox=Path(tmp)
            threading.Thread(target=server.serve_forever,daemon=True).start()
            try:
                port=server.server_port
                host=f"http://127.0.0.1:{port}"
                for path, expected in [("/llms.txt", 200), ("/sitemap.xml", 200), ("/examples/sync_example.py", 200), ("/examples/test_sync.py", 200), ("/examples/checkout.py", 200), ("/examples/test_checkout.py", 200), ("/preview.py", 404)]:
                    with self.subTest(path=path):
                        conn = HTTPConnection("127.0.0.1", port)
                        conn.request("GET", path)
                        self.assertEqual(conn.getresponse().status, expected)
                        conn.close()
                def send(text,origin=host):
                    conn=HTTPConnection("127.0.0.1",port)
                    conn.request("POST","/api/ask",json.dumps({"question":text,"reply":"test@example.org"}),{"Content-Type":"application/json","Origin":origin})
                    status=conn.getresponse().status
                    conn.close()
                    return status
                self.assertEqual(send(' '),400)
                self.assertEqual(send('message','https://example.org'),403)
                self.assertEqual(send('a'*1201),400)
                self.assertEqual(send('Ứng dụng iOS'),201)
                files=list(server.inbox.glob("*.txt"))
                self.assertEqual(len(files),1)
                self.assertIn('Ứng dụng iOS',files[0].read_text(encoding='utf-8'))
                conn=HTTPConnection("127.0.0.1",port)
                conn.request("GET","/"+files[0].name)
                self.assertEqual(conn.getresponse().status,404)
                conn.close()
            finally:
                server.shutdown()
