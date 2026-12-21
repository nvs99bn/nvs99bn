"""WSGI entry point for the portfolio, independent of the private preview inbox."""
import mimetypes
import os
from urllib.parse import quote, urlsplit
from wsgiref.simple_server import make_server

from release import BASE, PAGES, public_files
from portfolio_api import Services
import json


ROUTES = {f'{page}.html': '/' if page == 'index' else '/' + page for page in PAGES}


def render_site(origin):
    """Render once per worker, using only the validated public export."""
    origin = origin.rstrip('/')
    url = urlsplit(origin)
    if url.scheme not in ('http', 'https') or not url.netloc or url.path or url.query or url.fragment:
        raise ValueError('SITE_ORIGIN must be a full origin without a path')
    site = {}
    for name, data in public_files().items():
        if name.endswith(('.html', '.xml', '.txt')) and not name.startswith('assets/'):
            data = data.replace(BASE.encode(), (origin + '/').encode())
        mime = mimetypes.guess_type(name)[0] or 'application/octet-stream'
        if name.endswith(('.py', '.txt')):
            mime = 'text/plain'
        elif name.endswith('.webmanifest'):
            mime = 'application/manifest+json'
        elif name.endswith('.js'):
            mime = 'text/javascript'
        if mime.startswith('text/'):
            mime += '; charset=utf-8'
        site[ROUTES.get(name, '/' + name)] = (mime, data)
    return site


def api(path):
    if path == '/api/health':
        return 'application/json', b'{"status":"ok"}'
    return None


def create_app(origin):
    site = render_site(origin)
    services = Services(origin, site['/work.json'][1])
    capabilities = '<meta name="portfolio-services" content="' + ' '.join(sorted(services.features)) + '"/>'
    for route in ROUTES.values():
        mime, html = site[route]
        site[route] = mime, html.replace(b'</head>', capabilities.encode() + b'</head>', 1)

    def application(environ, start_response):
        path = environ['PATH_INFO']
        method = environ['REQUEST_METHOD']
        headers = [('X-Content-Type-Options', 'nosniff')]
        status = '200 OK'
        if method == 'POST' and path in ('/api/contact','/api/events','/api/assistant'):
            status, value = services.post(environ)
            headers.append(('Cache-Control','no-store'))
            result = ('application/json',json.dumps(value).encode())
        elif method not in ('GET', 'HEAD'):
            status = '405 Method Not Allowed'
            headers.append(('Allow', 'GET, HEAD'))
            result = ('text/plain', b'Method not allowed')
        elif path[1:] in ROUTES:
            target = ROUTES[path[1:]]
            query = environ.get('QUERY_STRING')
            if query:
                target += '?' + quote(query, safe="&=;%+/:?,@")
            headers.append(('Location', target))
            status = '308 Permanent Redirect'
            result = ('text/plain', b'')
        else:
            result = api(path) if path.startswith('/api/') else site.get(path)
            if result is None:
                status = '404 Not Found'
                result = ('text/plain', b'Not found')
        mime, body = result
        headers.extend([('Content-Type', mime), ('Content-Length', str(len(body)))])
        start_response(status, headers)
        return [] if method == 'HEAD' else [body]

    return application


PORT = int(os.getenv('PORT', '8080'))
app = create_app(os.getenv('SITE_ORIGIN', f'http://127.0.0.1:{PORT}'))

if __name__ == '__main__':
    with make_server('127.0.0.1', PORT, app) as server:
        print(f'Portfolio at http://127.0.0.1:{PORT}/', flush=True)
        server.serve_forever()
