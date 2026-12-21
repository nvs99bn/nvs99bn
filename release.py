"""Create a static portfolio archive from an explicit set of public files."""
import json
from publishing import POSTS, read_projects, render
from journal_build import feed
import re
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent
BASE = 'https://vsean.dev/'
PROJECTS = read_projects()
LIBRARY = render(BASE, PROJECTS)
PAGES = {name[:-5] for name in LIBRARY} | set('index card overview checkout-retries eventbridge-billing hr-payroll internal-chat manufacturing mcp-permissions platform-sync ticket-workflow vietnamese-search'.split())
FEEDS = {name:feed(POSTS,BASE,lang) for name,lang in [('feed.xml','en'),('feed-vi.xml','vi')]}
FILES = {
    'card.css','card.js','VSean-QR.png','VSean.vcf',
    *FEEDS, 'journal.css','journal.js','journal-demos.js','journal-demos.css','assets/dawn/u18.svg',
    'library.js','library.css','theme.js','overview.js','overview.css','journey.js','work.json','portfolio.js','sw.js','site.webmanifest',
    *[f'assets/dawn/{theme}-{name}.gif' for theme in ('dark','light') for name in ('mark','signature','flight')],
    'assets/dawn/VSean-logos.zip','assets/dawn/app-192.png','assets/dawn/app-512.png',
    'favicon.ico', '.nojekyll', 'VSean-CV.pdf', 'sitemap.xml', 'robots.txt', 'llms.txt', 'THIRD_PARTY_LICENSES.txt',
    'dawn.css', 'type.css', 'notes.css', 'icons.css', 'language.js', 'vi.js',
    'dawn.js', 'desk.js', 'sculpture.js', 'studio-loader.js', 'lab.js', 'message.js',
    'assets/dawn/portfolio-card.png','assets/dawn/contact-card.png', 'assets/dawn/desk.webp', 'assets/dawn/favicon-180.png',
    'assets/dawn/light-mark.svg', 'assets/dawn/dark-mark.svg',
    'examples/checkout.py', 'examples/test_checkout.py', 'examples/sync_example.py', 'examples/test_sync.py',
    *[f'{name}.html' for name in PAGES],
    *[f'assets/dawn/{theme}-{kind}.svg' for theme in ['light','dark','color'] for kind in ['wordmark','favicon']],
    *[f'assets/fonts/{font}-LICENSE.txt' for font in ['manrope','be-vietnam-pro']],
    *[f'assets/fonts/{font}-{subset}-{weight}-normal.woff2'
      for font, weight in [('manrope','wght'),('manrope','760'),('manrope','670'),('be-vietnam-pro','400'),('be-vietnam-pro','600')]
      for subset in ['latin','vietnamese']],
}


class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ('src','href') and value:
                url = urlsplit(value)
                resource = url.path.lstrip('/')
                if not url.scheme and url.path and resource not in FILES and resource not in PAGES | {'', './'}:
                    raise ValueError(f'Unexpected local link: {value}')


def public_files():
    sitemap = {item.text for item in ET.parse(ROOT/'sitemap.xml').iterfind('.//{*}loc')}
    if sitemap != {BASE + ('' if page == 'index' else page) for page in PAGES}:
        raise ValueError('Sitemap differs from the public portfolio pages')
    data = {}
    for name in sorted(FILES):
        path = ROOT / name
        if path.resolve() != path:
            raise ValueError(f'Unexpected symlink: {name}')
        content = LIBRARY.get(name) or FEEDS.get(name) or path.read_bytes()
        if name=='overview.html' and PROJECTS:
            content = content.replace(b'<!-- personal-releases -->',b'<a href="projects" data-library>Personal projects</a>')
        if name=='llms.txt':
            content += ('\n' + '\n'.join(BASE+key[:-5] for key in LIBRARY)+'\n').encode()
        if name.endswith('.html'):
            markup = content.decode().replace('<script data-legacy src="legacy.js"></script>', '')
            if 'data-legacy' in markup or 'local-inbox' in markup:
                raise ValueError(f'Preview markup in {name}')
            favicon = (
                'rel="icon" href="/favicon.ico" sizes="any"' in markup
                and 'rel="icon" type="image/png" sizes="192x192" href="/assets/dawn/app-192.png"' in markup
                if name == 'index.html'
                else 'rel="icon" type="image/png" sizes="192x192" href="assets/dawn/app-192.png"' in markup
            )
            if not favicon:
                raise ValueError(f'Missing stable favicon: {name}')
            Links().feed(markup)
            schema = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',markup,re.S)[1])
            canonical = BASE + ('' if name == 'index.html' else name[:-5])
            if schema.get('mainEntity',schema).get('url',schema.get('url')) != canonical or f'rel="canonical" href="{canonical}"' not in markup:
                raise ValueError(f'Invalid canonical URL in {name}')
            content = markup.encode()
        if b'nvs99bn.' + b'github.io' in content:
            raise ValueError(f'Legacy host in {name}')
        data[name] = content
    if f'Sitemap: {BASE}sitemap.xml' not in data['robots.txt'].decode().splitlines():
        raise ValueError('Missing canonical sitemap in robots.txt')
    # Provide a plain-text sitemap from the same verified set of canonical URLs.
    data['sitemap.txt'] = ''.join(url + '\n' for url in sorted(sitemap)).encode('utf-8')
    return data


def build():
    data = public_files()
    output = ROOT / 'dist' / 'portfolio.zip'
    output.parent.mkdir(exist_ok=True)
    with ZipFile(output,'w',compression=ZIP_DEFLATED) as bundle:
        for name,content in data.items():
            bundle.writestr(name,content)
    print(f'{len(data)} public files in {output}')


if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['--sync']:
        urls = sorted(BASE + ('' if slug=='index' else slug) for slug in PAGES)
        xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        (ROOT/'sitemap.xml').write_text(xml + ''.join(f'  <url><loc>{url}</loc></url>\n' for url in urls) + '</urlset>\n',encoding='utf-8')
    build()
