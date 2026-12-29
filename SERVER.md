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

GitHub Pages uses local search, email drafts and the Cloudflare services below. For same-origin JSON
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

## Optional Cloudflare deployment for Pages

The separate `vsean-ask` Worker reads public project summaries only. It refreshes
them from the published site every 15 minutes per active isolate. New slugs require
a new build. It does not store questions or connect to the private inbox.
The JD comparison runs in the browser, independently of this Worker.

Verify Workers Free on the personal account before deploying. A paid account
can incur usage charges. Check the bundle with
`wrangler deploy --dry-run --config cloudflare/wrangler.toml` and run
`node --test cloudflare/worker.test.js`. Deploy with
`wrangler deploy --config cloudflare/wrangler.toml`. Only enable
`<meta name="vsean-cloud" content="enabled" />` in the home page after testing
the endpoint from the production origin. Remove the meta tag to disable remote AI.
The Worker accepts POST requests from the Pages origin and applies rate limits
per client and per location. These limits are approximate. They do not enforce
a billing cap. API failures fall back to local lookup.

### Usage totals

With portfolio.js v9 on the card, each visit records one view. Sum `card-qr`
(QR links) and `card` (other links) for the total. Before this change,
`card` already included QR visits, so use only `card` for historical totals.

Cloudflare Web Analytics is set to manual installation because the main hostname
uses DNS-only GitHub Pages hosting. The production script loads after page load
and skips both analytics services when the visitor signals DNT or GPC.
Use Web Analytics for visits and Core Web Vitals, and D1 for portfolio interactions.

The production Pages origin sends a predefined event type and public page slug
to `/api/events`. The browser skips this for DNT or GPC. D1 stores daily counts
in UTC. A CV download event measures a click. Contact targets distinguish dialog opens
(`form`), Gmail or mail app launches (`gmail`, `mailto`), LinkedIn clicks
(`linkedin`) and submissions accepted by the delivery service (`accepted`).
These are browser events, including test traffic, not unique people or inbox receipts. No questions, IP addresses or job
descriptions are written to this table. Use the read-only query below to inspect
totals with an authenticated Wrangler session.

```sh
wrangler d1 execute vsean-portfolio-metrics --remote --config cloudflare/wrangler.toml --command "SELECT * FROM totals ORDER BY day DESC, count DESC LIMIT 100"
```

For a new database, initialize the schema before deployment.

```sql
CREATE TABLE IF NOT EXISTS totals (
  day TEXT, action TEXT, target TEXT, count INTEGER NOT NULL,
  PRIMARY KEY(day, action, target)
) WITHOUT ROWID;
```

### Email on GitHub Pages

Visitors can choose Gmail, a mail app or direct delivery. The production form
posts JSON to the Cloudflare Worker's `/api/contact` endpoint. The Worker validates
the reply address, message and honeypot, applies rate limits and uses a restricted
Cloudflare Email binding to deliver to the verified owner. It sends from
`hello@vsean.dev` and sets Reply-To to the visitor's address. Keep Email Routing
active for the public alias. Cached clients may still request a preflight check.

An explicit success response means the service accepted the message. It cannot
confirm inbox placement. A rejection, network failure or rate limit keeps the
draft available. No automatic retries are made. The private preview and the
optional Python SMTP service use their own delivery paths.
