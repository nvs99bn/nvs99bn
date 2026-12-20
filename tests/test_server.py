import unittest
from wsgiref.util import setup_testing_defaults

from release import BASE, PAGES
from server import create_app


class SiteTest(unittest.TestCase):
    origin = 'https://portfolio.example'

    @classmethod
    def setUpClass(cls):
        cls.site = staticmethod(create_app(cls.origin))

    def request(self, path, method='GET', query=''):
        env = {}
        setup_testing_defaults(env)
        env.update(PATH_INFO=path, REQUEST_METHOD=method, QUERY_STRING=query)
        response = []
        body = b''.join(self.site(env, lambda s, h: response.extend((s, dict(h)))))
        return (*response, body)

    def test_pages_and_old_links(self):
        sitemap = self.request('/sitemap.xml')[2].decode()
        for page in PAGES:
            route = '/' if page == 'index' else '/' + page
            status, headers, body = self.request(route)
            self.assertEqual(status, '200 OK')
            self.assertIn(f'rel="canonical" href="{self.origin}{route}"', body.decode())
            self.assertIn(f'<loc>{self.origin}{route}</loc>', sitemap)
            self.assertNotIn(BASE, body.decode())
            self.assertNotIn(b'local-inbox', body)
            status, headers, _ = self.request('/' + page + '.html', query='lang=vi')
            self.assertEqual(status, '308 Permanent Redirect')
            self.assertEqual(headers['Location'], route + '?lang=vi')

    def test_public_surface(self):
        for path in ['/preview.py', '/server.py', '/../server.py', '/.git/config', '/api/ask']:
            self.assertEqual(self.request(path)[0], '404 Not Found')
        self.assertEqual(self.request('/api/health')[2], b'{"status":"ok"}')
        self.assertEqual(self.request('/api/ask', 'POST')[0], '405 Method Not Allowed')
        status, headers, body = self.request('/dawn.js', 'HEAD')
        self.assertEqual(status, '200 OK')
        self.assertGreater(int(headers['Content-Length']), 0)
        self.assertEqual(body, b'')
