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

## Optional services

GitHub Pages runs local search and opens email drafts. For same-origin JSON
POST requests on the Python host, set `PORTFOLIO_DB` to a writable, persistent
SQLite file outside the checkout and restart the app. This enables daily totals
at `/api/events` and shared rate limits. Run `python portfolio_api.py` with the
same environment to inspect totals. No message bodies or questions go into SQLite.

- To enable `/api/contact`, configure `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`
  and `SMTP_FROM`. Use implicit TLS (`SMTP_PORT` defaults to 465). Mail goes
  only to the portfolio owner. The visitor's address is used for replies.
- For `/api/assistant`, set `AI_URL` to a chat completions endpoint and
  `AI_MODEL` to its model ID. Supply `AI_KEY` if needed. Only the explicit AI
  button forwards the question and matching public project notes.

Store credentials in the host's secret manager. Use HTTPS, match `SITE_ORIGIN`
to the browser origin and rate limit API requests at the reverse proxy.
The private inbox in `preview.py` is separate.

Run `python -B -m unittest discover -s tests` to verify both modes.
