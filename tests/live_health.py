"""Check the public export and CORS routes without sending mail or spending AI quota."""
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from xml.etree import ElementTree
from time import sleep
import json
import re

SITE = "https://vsean.dev"
API = "https://vsean-ask.nvs99bn.workers.dev"


def get(url, method="GET"):
    headers = {"User-Agent": "VSean-Site-Health/1.0 (+https://vsean.dev)"}
    if method == "OPTIONS":
        headers.update({"Origin": SITE, "Access-Control-Request-Method": "POST",
                        "Access-Control-Request-Headers": "content-type"})
    for attempt in range(3):
        try:
            with urlopen(Request(url, method=method, headers=headers), timeout=15) as r:
                assert r.geturl() == url, url
                if method == "OPTIONS":
                    assert r.status == 204 and r.headers.get("Access-Control-Allow-Origin") == SITE, url
                    assert "POST" in r.headers.get("Access-Control-Allow-Methods", ""), url
                    assert "content-type" in r.headers.get("Access-Control-Allow-Headers", "").lower(), url
                else:
                    assert r.status == 200, url
                return r.read()
        except OSError:
            if attempt == 2:
                raise
            sleep(2 ** attempt)


def check(url):
    assert url.startswith(SITE + "/"), url
    page = get(url).decode()
    assert f'rel="canonical" href="{url}"' in page, url
    assert f'property="og:url" content="{url}"' in page, url
    if url == SITE + "/":
        assert 'href="/favicon.ico" sizes="any"' in page and 'href="/assets/dawn/app-192.png"' in page, url
    json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', page, re.S)[1])


if __name__ == "__main__":
    pages = [loc.text for loc in ElementTree.fromstring(get(SITE + "/sitemap.xml")).iterfind(".//{*}loc")]
    assert len(set(pages)) == len(pages) and set(pages) == set(get(SITE + "/sitemap.txt").decode().splitlines())
    assert SITE + "/card" in pages and SITE + "/" in pages
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(check, pages))
    for path, signature in [("/favicon.ico", b"\x00\x00\x01\x00"),
                            ("/VSean-QR.png", b"\x89PNG"), ("/VSean.vcf", b"BEGIN:VCARD"),
                            ("/VSean-CV.pdf", b"%PDF"), ("/assets/dawn/app-192.png", b"\x89PNG"),
                            ("/assets/dawn/contact-card.png", b"\x89PNG")]:
        assert get(SITE + path).startswith(signature), path
    assert b"https://vsean.dev/card" in get(SITE + "/llms.txt")
    assert b"https://vsean.dev/sitemap.xml" in get(SITE + "/robots.txt")
    for route in ("contact", "assistant", "events"):
        get(API + "/api/" + route, "OPTIONS")
    print("Checked", len(pages), "pages, public downloads, discovery files and API preflights.")
