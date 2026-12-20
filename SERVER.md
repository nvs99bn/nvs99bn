# Portfolio hosting

GitHub Pages publishes the static archive from `python -B release.py`. Article links use
extensionless paths. GitHub Pages also resolves older `.html` links.

Run `npm start` with Python 3.10+ to preview the WSGI site at
`http://127.0.0.1:8080/`. Set `PORT` to change the local port. The server renders
the validated public files once at startup. Restart after editing the site.

For a Python host, use a production WSGI runner with entry point `server:app`
and set `SITE_ORIGIN` to the HTTPS origin at the domain root. For example,
with Gunicorn installed on Linux, run `gunicorn server:app`. Route all paths
to the app. Check `/api/health`, `/sitemap.xml` and `/manufacturing` before
switching DNS. The server redirects old article links to extensionless URLs.

Add read endpoints in `api()` in `server.py`. Only GET and HEAD are enabled.
The private inbox in `preview.py` is separate. Email links still open a draft.
Run `python -B -m unittest discover -s tests` to verify both modes.
