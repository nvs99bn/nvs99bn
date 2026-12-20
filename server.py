"""WSGI entry point for the portfolio, independent of the private preview inbox."""
import mimetypes
import os
from urllib.parse import quote, urlsplit
from wsgiref.simple_server import make_server

from release import BASE, PAGES, public_files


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

    def application(environ, start_response):
        path = environ['PATH_INFO']
        method = environ['REQUEST_METHOD']
        headers = [('X-Content-Type-Options', 'nosniff')]
        status = '200 OK'
        if method not in ('GET', 'HEAD'):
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
