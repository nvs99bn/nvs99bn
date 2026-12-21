from unittest import TestCase
from publishing import render, published, POSTS

BASE = 'https://vsean.dev/'


class PublishingTest(TestCase):
    def test_alternates(self):
        pages = render(BASE, [])
        self.assertEqual(len(pages), 4 + len(POSTS)*2)
        for path, body in pages.items():
            slug = path[:-5].removesuffix('-vi')
            for lang, suffix in [('en', ''), ('vi', '-vi')]:
                self.assertIn(f'hreflang="{lang}" href="{BASE}{slug}{suffix}"'.encode(), body)
            self.assertNotIn(b'href="projects"', body)

    def test_public_projects(self):
        project = dict(status='released', slug='example', released='2026-12-21',
                       demo='https://example.org/', source='https://example.org/source')
        for field in ('title', 'summary', 'contribution', 'evidence'):
            project[field] = dict(en='Sample & demo', vi='Ví dụ')
        rows = published([project, dict(status='draft'), dict(status='archived')])
        self.assertEqual(rows, [project])
        pages = render(BASE, rows)
        self.assertIn(b'Sample &amp; demo', pages['project-example.html'])
        self.assertIn('Ví dụ'.encode(), pages['projects-vi.html'])
        self.assertIn(b'Source code', pages['project-example.html'])
        closed = dict(project)
        del closed['source']
        self.assertNotIn(b'Source code', render(BASE, published([closed]))['project-example.html'])
        with self.assertRaises(ValueError):
            published([project, project])
        with self.assertRaises(ValueError):
            published([dict(project, demo='javascript:void(0)')])


    def test_journal_feeds(self):
        import xml.etree.ElementTree as et
        from journal_build import feed
        for lang, suffix in [('en',''),('vi','-vi')]:
            items = et.fromstring(feed(POSTS, BASE, lang)).findall('channel/item')
            self.assertEqual(len(items), len(POSTS))
            self.assertEqual({i.findtext('link') for i in items}, {BASE+k+suffix for k in POSTS})

    def test_drafts_are_excluded_and_public_posts_need_both_languages(self):
        import json
        from tempfile import TemporaryDirectory
        from pathlib import Path
        from journal_build import read_posts
        with TemporaryDirectory() as tmp:
            post = Path(tmp)/'test.en.md'
            post.write_text('---\n{"status":"draft"}\n---\nDraft')
            self.assertEqual(read_posts(Path(tmp)), {})
            metadata = dict(status='published',title='Test',summary='Example',topic='product',date='2026-12-22')
            post.write_text('---\n'+json.dumps(metadata)+'\n---\nTest')
            with self.assertRaises(ValueError):
                read_posts(Path(tmp))
