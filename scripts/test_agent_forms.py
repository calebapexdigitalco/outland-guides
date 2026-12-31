"""Keep the public WebMCP inquiry forms consistent and under traveler control."""
import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1] / 'outputs'


class Forms(HTMLParser):
    def __init__(self, markup):
        super().__init__()
        self.forms = {}
        self.current = None
        self.feed(markup)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'form':
            self.current = []
            self.forms[attrs.get('id')] = (attrs, self.current)
        elif self.current is not None and tag in ('input', 'select', 'textarea'):
            self.current.append(attrs)

    def handle_endtag(self, tag):
        if tag == 'form':
            self.current = None


class AgentFormsTests(unittest.TestCase):
    def test_traveler_reviews_inquiries_before_sending(self):
        home = Forms((ROOT / 'index.html').read_text(encoding='utf-8')).forms
        contact = Forms((ROOT / 'contact.html').read_text(encoding='utf-8')).forms
        script = (ROOT / 'assets/shared-inquiry.js').read_text(encoding='utf-8')
        markup = json.loads(re.search(r'const markup = (".*");', script).group(1))
        shared = Forms(markup).forms
        self.assertEqual(home['inquiry-form'], shared['inquiry-form'])

        names = set()
        for form, fields in (shared['inquiry-form'], contact['contact-form']):
            with self.subTest(form=form['id']):
                self.assertTrue(form['toolname'].strip())
                self.assertNotIn(form['toolname'], names)
                names.add(form['toolname'])
                self.assertTrue(form['tooldescription'].strip())
                self.assertNotIn('toolautosubmit', form)
                self.assertEqual(form['method'].lower(), 'post')
                self.assertTrue(form['action'].startswith('https://formspree.io/f/'))
                self.assertTrue(fields)
                for field in fields:
                    self.assertTrue(field['name'].strip())
                    self.assertTrue(field['toolparamdescription'].strip())

    def test_route_finder_requires_confirmation_at_each_step(self):
        source = (ROOT / 'assets/kilimanjaro-route-finder.js').read_text(encoding='utf-8')
        for attribute in ('toolname', 'tooldescription', 'toolparamdescription'):
            self.assertIn(attribute, source)
        self.assertNotIn('toolautosubmit', source.lower())
        self.assertIn('event.respondWith(', source)
