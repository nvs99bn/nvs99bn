"""Refresh the public profile using only the public feed and allowlisted repositories."""
from datetime import datetime, timedelta, timezone
from html import escape
from pathlib import Path
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET
import json
import re

ROOT = Path(__file__).resolve().parent
REPOS = ("nvs99bn", "checkout-ledger", "commerce-field-map")
ZONE = timezone(timedelta(hours=7))


def fetch(url):
    with urlopen(Request(url, headers={"User-Agent": "VSean-profile"}), timeout=25) as res:
        return res.read()


def articles(xml):
    rows = []
    for item in ET.fromstring(xml).findall("channel/item")[:3]:
        title = " ".join(item.findtext("title").split())
        url = item.findtext("link")
        if not title or not re.fullmatch(r"https://vsean\.dev/[a-z0-9-]+", url):
            raise ValueError("Unexpected article")
        label = escape(title, quote=False).replace("[", "&#91;").replace("]", "&#93;")
        rows.append(f"- [{label}]({url})")
    if len(rows) != 3:
        raise ValueError("Incomplete feed")
    return "\n".join(rows)


def history(today):
    start = today - timedelta(days=13)
    counts = {start + timedelta(days=i): 0 for i in range(14)}
    for repo in REPOS:
        api = f"https://api.github.com/repos/nvs99bn/{repo}"
        if json.loads(fetch(api))["private"]:
            raise ValueError("Expected public repository")
        for page in range(1, 11):
            rows = json.loads(fetch(f"{api}/commits?author=nvs99bn&since={start-timedelta(days=1)}T00:00:00Z&per_page=100&page={page}"))
            for entry in rows:
                date = datetime.fromisoformat(entry["commit"]["committer"]["date"].replace("Z","+00:00"))
                day = date.astimezone(ZONE).date()
                if day in counts:
                    counts[day] += 1
            if len(rows) < 100:
                break
        else:
            raise ValueError("Incomplete history")
    return counts


def chart(counts, dark):
    bg, ink, muted, base, top, front, side = (
        ("#211b19","#fff6eb","#e3b69a","#49372f","#ffc29f","#f58655","#b44e2f") if dark else
        ("#fff6eb","#35241e","#85523e","#eddcd0","#ffa773","#de602a","#983719")
    )
    days = list(counts)
    period = f"{days[0]:%d %b} – {days[-1]:%d %b %Y}"
    parts = [f"""<svg xmlns="http://www.w3.org/2000/svg" width="720" height="213" viewBox="0 0 720 213">
    <title>{sum(counts.values())} public commits · {period} · UTC+7</title>
    <rect width="720" height="213" rx="20" fill="{bg}"/>
    <g font-family="Arial,sans-serif" fill="{ink}">
    <text x="24" y="36" font-size="21" font-weight="bold">{sum(counts.values())} commits</text>
    <text x="696" y="35" text-anchor="end" font-size="15" fill="{muted}">{period} · UTC+7</text>"""]
    for i,(day,n) in enumerate(counts.items()):
        h = round(n * 72 / max(1,max(counts.values())))
        parts.append(f'<g transform="translate({48+i*48} 157)" text-anchor="middle"><title>{day}: {n}</title>')
        if h:
            parts.append(f'<path fill="{front}" d="M-19 -{h}l19 9v{h}l-19 -9Z"/><path fill="{side}" d="M0 {9-h}l19 -9v{h}l-19 9Z"/>')
            parts.append(f'<text y="{-h-17}" font-size="15" font-weight="bold">{n}</text>')
        parts.append(f'<path fill="{top if n else base}" transform="translate(0 {-h})" d="M-19 0L0 -9L19 0L0 9Z"/><text y="34" fill="{muted}" font-size="14">{day:%d}</text></g>')
    return "\n".join(parts)+"</g></svg>\n"


if __name__ == "__main__":
    links = articles(fetch("https://vsean.dev/feed.xml"))
    counts = history(datetime.now(ZONE).date())
    readme = ROOT / "README.md"
    before, rest = readme.read_text(encoding="utf8").split("<!-- journal:start -->")
    _, after = rest.split("<!-- journal:end -->")
    readme.write_text(before+"<!-- journal:start -->\n\n"+links+"\n\n<!-- journal:end -->"+after,encoding="utf8",newline="\n")
    for mode in ("light","dark"):
        (ROOT / f"assets/dawn/activity-{mode}.svg").write_text(chart(counts,mode=="dark"),encoding="utf8")
