"""Render the bilingual engineering library at build time without a CMS."""
from datetime import date
from html import escape
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

from journal_build import journal_pages, read_posts, TOPICS

POSTS = read_posts()
from fieldnotes import FLOWS


def published(rows):
    """Only explicit releases can enter the public archive."""
    seen = set()
    result = []
    for row in rows:
        if row['status'] in ('draft', 'archived'):
            continue
        if row['status'] != 'released':
            raise ValueError('Unexpected project status')
        slug = row['slug']
        if not re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*', slug) or slug in seen:
            raise ValueError('Invalid or duplicate personal project slug')
        seen.add(slug)
        date.fromisoformat(row['released'])
        for field in ['title','summary','contribution','evidence']:
            if not all(row[field][lang].strip() for lang in ('en','vi')):
                raise ValueError('Both languages are required')
        for field in ['demo','source']:
            if field == 'source' and not row.get(field):
                continue
            url = urlsplit(row[field])
            if url.scheme != 'https' or not url.hostname or url.username or url.password:
                raise ValueError('Expected a public HTTPS link')
        result.append(row)
    return sorted(result,key=lambda row:row['released'],reverse=True)


def read_projects():
    raw = Path(__file__).with_name('projects.json').read_text(encoding='utf-8')
    return published(json.loads(raw))


def render(base, projects):
    files = {}
    for lang in ('en','vi'):
        vi = lang == 'vi'
        def t(pair):
            return escape(pair.split('|')[-1 if vi else 0])
        def route(slug):
            return slug + ('-vi' if vi else '')
        def link(slug, text):
            return f'<a href="{route(slug)}">{t(text)}</a>'
        def page(slug,title,description,body,kind='CollectionPage',published_on=None):
            if route(slug)+'.html' in files:
                raise ValueError('Duplicate page: '+slug)
            en, vn = slug, slug+'-vi'
            other = en if vi else vn
            url = base+route(slug)
            title = title if kind=='BlogPosting' else title.split('|')[-1 if vi else 0]
            desc = description if kind=='BlogPosting' else description.split('|')[-1 if vi else 0]
            schema = {'@context':'https://schema.org','@type':kind,'url':url,'inLanguage':lang,
                      'name':title,'description':desc,'author':{'@type':'Person','name':'Nguyễn Văn Sơn','url':base,'@id':base+'#person'}}
            if published_on:
                schema.update(headline=title,datePublished=published_on,image=base+'assets/dawn/portfolio-card.png')
            journal = kind in ('BlogPosting','Blog')
            extra_head = ''
            extra_scripts = ''
            if journal:
                extra_head = f'<link rel="alternate" type="application/rss+xml" href="{route("feed")}.xml" title="VSean RSS"/><link rel="stylesheet" href="journal.css"/>'
                extra_scripts = '<script src="journal.js"></script>'
            if kind == 'Blog':
                schema['blogPost'] = [{'@type':'BlogPosting','headline':pair[lang]['title'],'url':base+route(key)} for key,pair in POSTS.items()]
            if kind == 'BlogPosting':
                post=POSTS[slug][lang]
                schema.update(dateModified=post.get("updated",post['date']),articleSection=TOPICS[post['topic']][vi],
                              mainEntityOfPage=url,isPartOf={'@type':'Blog','url':base+route("blog")})
                if '{{demo}}' in post['body']:
                    extra_head += '<link rel="stylesheet" href="journal-demos.css"/>'
                    extra_scripts += '<script src="journal-demos.js"></script>'
            data = json.dumps(schema,ensure_ascii=False).replace('<',r'\u003c')
            files[route(slug)+'.html'] = f"""<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/>
<meta name="theme-color" content="#fffaf3"/><script src="theme.js?v=19"></script>
<title>{escape(title)} · VSean</title><meta name="description" content="{escape(desc)}"/>
<link rel="canonical" href="{url}"/>
<link rel="alternate" hreflang="en" href="{base+en}"/>
<link rel="alternate" hreflang="vi" href="{base+vn}"/>
<link rel="alternate" hreflang="x-default" href="{base+en}"/>
<meta property="og:title" content="{escape(title)} · VSean"/>
<meta property="og:description" content="{escape(desc)}"/>
<meta property="og:url" content="{url}"/><meta property="og:type" content="{'article' if published_on else 'website'}"/>
<meta property="og:image" content="{base}assets/dawn/portfolio-card.png"/>
<meta name="twitter:card" content="summary_large_image"/>
<link rel="icon" type="image/png" sizes="192x192" href="assets/dawn/app-192.png"/>
<link rel="stylesheet" href="overview.css?v=3"/><link rel="stylesheet" href="type.css?v=2"/>
<link rel="stylesheet" href="icons.css"/><link rel="stylesheet" href="library.css"/>
{extra_head}
<script type="application/ld+json">{data}</script>
</head><body class="library{' journal' if journal else ''}" >
<div class="viewport-edge top"></div><div class="viewport-edge bottom"></div>
<header><a href="./"><img width="105" height="42" src="assets/dawn/light-wordmark.svg" alt="VSean"/></a>
<a href="overview">{t('Quick view|Tổng quan')}</a>
<a id="language" class="primary" href="{other}" hreflang="{'en' if vi else 'vi'}">{'EN' if vi else 'VI'}</a>
<button id="theme" aria-label="{t('Theme|Giao diện')}"><i class="glyph glyph-sun" aria-hidden="true"></i></button></header>
<nav aria-label="{t('Library|Thư viện')}">{link('engineering','Architecture|Kiến trúc')}{link('blog','Journal|Nhật ký')}{link('projects','Personal projects|Dự án cá nhân') if projects else ''}</nav>
<main>{body}</main>
<footer><a href="./#ask">{t('Ask VSean|Hỏi VSean')} ↗</a><a href="mailto:hello@vsean.dev">hello@vsean.dev</a></footer>
<script src="library.js"></script>{extra_scripts}<script src="portfolio.js?v=7"></script></body></html>""".encode()

        links = {pair[lang]["flow"]:slug for slug,pair in POSTS.items() if pair[lang].get("flow")}
        if links.keys() - {row[0] for row in FLOWS}:
            raise ValueError("Unknown article workflow")
        notes = {key:note for key,note,*_ in FLOWS}
        diagrams = []
        for key,note,name,prompt,fault,steps in FLOWS:
            diagrams.append(dict(id=key,note=note,name=t(name),prompt=t(prompt),fault=t(fault),
                article=route(links[key]) if key in links else '',
                steps=[[icon,t(label),t(ok),t(error)] for icon,label,ok,error in steps]))
        flow_data = json.dumps(diagrams,ensure_ascii=False).replace('<',r'\u003c')
        title='Architecture Explorer|Khám phá kiến trúc'
        desc='Follow a request through four steps. Introduce a failure and inspect what changes.|Theo dõi một yêu cầu qua bốn bước. Thử tạo lỗi và xem điều gì thay đổi.'
        page('engineering',title,desc,f"""
<small>{t('Interactive diagrams · 06|Sơ đồ tương tác · 06')}</small><h1>{t(title)}</h1><p class="lead">{t(desc)}</p>
<div class="topics" id="topics">{''.join(f'<a href="#{d["id"]}">{d["name"]}</a>' for d in diagrams)}</div>
<section id="diagram" aria-label="{t('System diagram|Sơ đồ hệ thống')}">
<div class="question"><h2 id="scenario">{diagrams[0]['prompt']}</h2>
<div id="modes"><button id="normal">{t('Normal|Bình thường')}</button><button id="fault">{diagrams[0]['fault']}</button></div></div>
<div class="nodes" id="nodes"></div>
<div class="inspector"><div aria-live="polite" aria-atomic="true"><small id="position"></small><h3 id="step"></h3><p id="explanation"></p></div>
<div class="controls"><button id="back" aria-label="{t('Previous step|Bước trước')}">←</button>
<button id="next" class="primary">{t('Next step|Bước tiếp')} →</button></div></div></section>
<div class="reading"><a id="note">{t('Project note|Ghi chú dự án')} ↗</a><a id="essay">{t('Read the article|Đọc bài viết')} ↗</a>
<button id="copy-link">{t('Copy link|Sao chép liên kết')}</button></div>
<p class="fine">{t('Illustrative flows with fictional data. No live systems are connected.|Luồng minh họa với dữ liệu giả định. Không kết nối hệ thống thật.')}</p>
<noscript>{''.join(f'<h2>{d["name"]}</h2><p>{d["prompt"]}</p><a href="{d["note"]}">{d["name"]} ↗</a>' for d in diagrams)}</noscript>
<script type="application/json" id="flow-data">{flow_data}</script>""",'WebPage')
        journal_pages(POSTS,page,lang,route,t)
        if projects:
            cards = []
            for row in projects:
                slug='project-'+row['slug']
                name,summary,work,evidence=[escape(row[k][lang]) for k in ['title','summary','contribution','evidence']]
                source = ''
                if row.get('source'):
                    source = f'<a href="{escape(row["source"])}">{t("Source code|Mã nguồn")} ↗</a>'
                stack = ' · '.join(escape(s) for s in row.get('stack', []))
                cards.append(f'<a class="entry" href="{route(slug)}"><small>{escape(row["released"])}</small><h2>{name} ↗</h2><p>{summary}</p><p class="fine">{stack}</p></a>')
                page(slug,row['title'][lang],row['summary'][lang],f"""<article><small>{t('Personal project|Dự án cá nhân')} · {escape(row['released'])}</small><h1>{name}</h1><p class="lead">{summary}</p>
<div class="reading"><a href="{escape(row['demo'])}">{t('Open project|Mở dự án')} ↗</a>
{source}</div>
<small>{stack}</small>
<h2>{t('How I built it|Cách tôi xây dựng ứng dụng')}</h2><p>{work}</p>
<h2>{t('Try it|Trải nghiệm thử')}</h2><p>{evidence}</p></article>""",'WebPage',row['released'])
            title='Personal projects|Dự án cá nhân'
            page('projects',title,'Independent releases by Văn Sơn|Sản phẩm độc lập của Văn Sơn',f'<h1>{t(title)}</h1><div class="entries">{"".join(cards)}</div>')
    return files

