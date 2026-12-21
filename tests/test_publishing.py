from unittest import TestCase
from publishing import render, published

BASE = 'https://vsean.dev/'


class PublishingTest(TestCase):
    def test_alternates(self):
        pages = render(BASE, [])
        self.assertEqual(len(pages), 10)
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

