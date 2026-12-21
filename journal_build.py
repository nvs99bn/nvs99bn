"""Publish paired Markdown posts as static HTML and localized feeds."""
from datetime import date, datetime, timezone
from email.utils import format_datetime
from html import escape
import json
from math import ceil
from pathlib import Path
import re
from xml.etree import ElementTree as ET

from markdown_it import MarkdownIt
from pygments import highlight
from pygments.formatters.html import HtmlFormatter
from pygments.lexers import get_lexer_by_name
from pygments.util import ClassNotFound

ROOT = Path(__file__).with_name("journal")
TOPICS = {
    "product": ("Product engineering", "Nghiệp vụ"),
    "engineering": ("Engineering", "Kỹ thuật"),
    "ai": ("AI & automation", "AI và tự động hóa"),
    "building": ("Building in public", "Làm sản phẩm"),
    "lessons": ("Lessons learned", "Bài học"),
}
FEATURE = "trace-a-repair"
RELATED = {
    "mcp-payroll": ["overnight-ticket", "trace-a-repair"],
    "trace-a-repair": ["overnight-ticket", "aws-recovery"],
    "daily-run": ["aws-recovery", "retry-receipt"],
    "aws-recovery": ["retry-receipt", "daily-run"],
    "overnight-ticket": ["mcp-payroll", "trace-a-repair"],
    "retry-receipt": ["aws-recovery", "overnight-ticket"],
}


def read_posts(folder=ROOT):
    posts = {}
    for path in sorted(folder.glob("*.md")):
        match = re.fullmatch(r"([a-z0-9]+(?:-[a-z0-9]+)*)\.(vi|en)\.md", path.name)
        if not match:
            raise ValueError(f"Unexpected file name: {path}")
        slug, lang = match.groups()
        raw = path.read_text(encoding="utf-8-sig")
        if not raw.startswith("---\n"):
            raise ValueError(f"Missing metadata in {path}")
        header, body = raw[4:].split("\n---\n", 1)
        post = json.loads(header)
        if post["status"] in ("draft", "archived"):
            continue
        if post["status"] != "published" or post["topic"] not in TOPICS:
            raise ValueError(f"Bad status or topic in {path}")
        if not all(post[k].strip() for k in ("title", "summary")) or not body.strip():
            raise ValueError(f"Incomplete post: {path}")
        day = date.fromisoformat(post["date"])
        if date.fromisoformat(post.get("updated", post["date"])) < day:
            raise ValueError(f"Update predates publication: {path}")
        for key in ("flow","note"):
            if post.get(key) and not re.fullmatch("[a-z0-9-]+", post[key]):
                raise ValueError(f"Invalid {key} in {path}")
        posts.setdefault(slug, {})[lang] = dict(post, body=body, slug=slug)
    for slug, pair in posts.items():
        if set(pair) != {"en", "vi"} or any(pair["en"].get(k) != pair["vi"].get(k)
                                                for k in ("date", "topic", "flow", "note")):
            raise ValueError(f"Publish matching English and Vietnamese versions: {slug}")
    return dict(sorted(posts.items(), key=lambda kv: kv[1]["en"]["date"], reverse=True))


def colorize(code, language, attrs):
    try:
        lexer = get_lexer_by_name(language)
    except ClassNotFound:
        return escape(code)
    return highlight(code, lexer, HtmlFormatter(nowrap=True))


def render_markdown(post, vi):
    md = MarkdownIt("commonmark", {"html": False, "highlight": colorize}).enable("table")
    tokens = md.parse(post["body"])
    headings = []
    demo_count = 0
    for i, tok in enumerate(tokens):
        if tok.type == "heading_open":
            if tok.tag not in ("h2","h3"):
                raise ValueError("Use ## and ### in journal articles")
            if tok.tag == "h2":
                anchor = f"section-{len(headings)+1}"
                tok.attrSet("id", anchor)
                headings.append((anchor, escape(tokens[i+1].content.replace("`",""))))
        if tok.type == "inline" and tok.content == "{{demo}}" and tokens[i-1].type == "paragraph_open":
            demo_count += 1
            fallback = "Dữ liệu minh họa. Bật JavaScript để thử." if vi else "Illustrative data. Enable JavaScript to try it."
            tokens[i-1].tag = tokens[i+1].tag = "div"
            tokens[i-1].attrSet("class", "journal-demo")
            tokens[i-1].attrSet("data-demo", post["slug"])
            tok.type = "html_block"
            tok.content = f"<noscript>{fallback}</noscript>"
        if tok.type == "table_open":
            tok.attrSet("class", "comparison")
    if demo_count > 1 or (demo_count and post["slug"] not in RELATED):
        raise ValueError(f"Check interactive demo for {post['slug']}")
    html = md.renderer.render(tokens, md.options, {})
    html = html.replace('<table class="comparison">','<div tabindex="0" class="scroll-table"><table class="comparison">').replace('</table>','</table></div>')
    return html, headings


def duration(p, vi):
    minutes = max(1,ceil(len(p["body"].split()) / (245 if vi else 210)))
    return str(minutes) + (" phút đọc" if vi else " min read")


def stamp(p, vi):
    d = date.fromisoformat(p["date"])
    label = d.strftime("%d/%m/%Y") if vi else d.strftime("%d %b %Y")
    return f'<time datetime="{d.isoformat()}">{label}</time> · {duration(p,vi)}'


def feed(posts, base, lang):
    vi = lang == "vi"
    suffix = "-vi" if vi else ""
    root = ET.Element("rss",version="2.0")
    channel = ET.SubElement(root,"channel")
    def fields(node, **pairs):
        for k,v in pairs.items():
            ET.SubElement(node,k).text = v
    fields(channel, title="VSean · "+("Nhật ký kỹ thuật" if vi else "Engineering Journal"),
           link=base+"blog"+suffix, language=lang,
           description="Bài viết kỹ thuật của Văn Sơn" if vi else "Engineering articles by Văn Sơn")
    for slug, pair in posts.items():
        p = pair[lang]
        url = base + slug + suffix
        day = datetime.fromisoformat(p["date"]).replace(tzinfo=timezone.utc)
        fields(ET.SubElement(channel,"item"),title=p["title"],link=url,guid=url,
               category=TOPICS[p["topic"]][vi], description=p["summary"],
               pubDate=format_datetime(day,usegmt=True))
    return ET.tostring(root, encoding="utf-8",xml_declaration=True)

def journal_pages(posts, page, lang, route, t):
    vi = lang == "vi"
    articles = {slug: pair[lang] for slug,pair in posts.items()}
    title = t("Engineering Journal|Nhật ký kỹ thuật")
    desc = t("Decisions behind my work on ERP, mobile apps and automation.|Những quyết định khi tôi xây dựng ERP, ứng dụng di động và quy trình tự động hóa.")
    controls = [("all",t("All|Tất cả"))] + [(k,v[vi]) for k,v in TOPICS.items() if any(p["topic"] == k for p in articles.values())]
    buttons = "".join(f'<button data-topic="{k}" aria-pressed="{"true" if k=="all" else "false"}">{label}</button>' for k,label in controls)
    cards = []
    for slug in sorted(articles, key=lambda s:s != FEATURE):
        p = articles[slug]
        label = TOPICS[p["topic"]][vi]
        cover = '<img class="journal-cover" src="assets/dawn/u18.svg" width="560" height="360" alt=""/>' if slug==FEATURE else ""
        cta = t("Read the story|Đọc bài") if cover else ""
        cards.append(f"""<a class="story{' featured-story' if cover else ''}" href="{route(slug)}" data-category="{p['topic']}">
{cover}<div><small>{label}</small><h2>{escape(p['title'])}</h2><p>{escape(p['summary'])}</p>
<div class="story-meta">{stamp(p,vi)}</div></div><span class="story-link">{cta} ↗</span></a>""")
    page("blog", title, desc, f"""<div class="journal-index">
<div class="mast"><h1>{title}<span>.</span></h1><a class="rss" href="{route('feed')}.xml"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="3" cy="13" r="1"/><path d="M2 7a7 7 0 0 1 7 7M2 2a12 12 0 0 1 12 12"/></svg> RSS</a></div>
<div class="topics-bar" role="group" aria-label="{t('Topics|Chủ đề')}" hidden>{buttons}</div>
<div id="stories">{''.join(cards)}</div></div>""", "Blog")
    for slug,p in articles.items():
        prose, headings = render_markdown(p,vi)
        toc = "".join(f'<a href="#{anchor}">{text}</a>' for anchor,text in headings)
        related = []
        for other in dict.fromkeys(RELATED.get(slug, [])+list(articles)):
            if other in articles and other != slug and len(related)<2:
                related.append(f'<a href="{route(other)}">{escape(articles[other]["title"])} ↗</a>')
        references = []
        if p.get('flow'):
            references.append(f'<a href="{route("engineering")}#{p["flow"]}">{t("Explore the flow|Xem sơ đồ")} ↗</a>')
        note = p.get("note")
        if note:
            target = route(note) if note.startswith("project-") else note
            references.append(f'<a href="{target}">{t("Project note|Ghi chú dự án")} ↗</a>')
        label = TOPICS[p["topic"]][vi]
        updated = ""
        if p.get("updated") and p["updated"] != p["date"]:
            display = date.fromisoformat(p["updated"]).strftime("%d/%m/%Y" if vi else "%d %b %Y")
            updated = f' · {t("Updated|Cập nhật")} {display}'
        page(slug,p["title"],p["summary"],f"""
<div id="read-progress" aria-hidden="true"></div>
<div class="journal-head" id="begin">
<a class="back-link" href="{route('blog')}">← {title}</a>
<small>{label}</small>
<h1>{escape(p["title"])}</h1>
<p class="lead">{escape(p["summary"])}</p>
<div class="story-meta">Văn Sơn · {stamp(p,vi)}{updated}</div>
</div>
<div class="article-layout">
<div class="contents"><details open><summary>{t('On this page|Trong bài này')}</summary>
<div>{toc}</div></details>
<a href="#begin">↑ {t('Back to top|Đầu bài')}</a></div>
<article class="journal-text">{prose}
<div class="reading">{''.join(references)}</div>
</article></div>
<section class="more"><h2>{t('Read next|Đọc tiếp')}</h2>{''.join(related)}</section>
""","BlogPosting",p["date"])
