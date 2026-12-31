"""Keep the public discovery catalog and trip planning guide in sync."""
import json
from pathlib import Path
import re
import unittest
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1] / 'outputs'
ORIGIN = 'https://outlandguides.com'
SKILL = ROOT / '.well-known/agent-skills/outland-trip-planning/SKILL.md'


class AgentDiscoveryTests(unittest.TestCase):
    def test_trip_planning_manifest(self):
        catalog = json.loads((ROOT / '.well-known/ai-catalog.json').read_text(encoding='utf-8'))
        self.assertTrue(catalog['specVersion'])
        self.assertEqual(catalog['host']['displayName'], 'Outland Guides')
        self.assertEqual(catalog['host']['documentationUrl'], ORIGIN + '/llms.txt')
        self.assertTrue(catalog['entries'])
        entry, = catalog['entries']
        self.assertEqual(entry['identifier'], 'urn:air:outlandguides.com:' + SKILL.parent.name)
        self.assertTrue(entry['displayName'])
        self.assertEqual(entry['type'], 'application/agent-skills+md')
        self.assertEqual(entry['url'], ORIGIN + '/' + SKILL.relative_to(ROOT).as_posix())
        self.assertNotIn('data', entry)
        queries = entry['representativeQueries']
        self.assertTrue(2 <= len(queries) <= 5)
        self.assertTrue(all(isinstance(q, str) and q.strip() for q in queries))

    def test_trip_planning_guide_uses_public_pages(self):
        guide = SKILL.read_text(encoding='utf-8')
        self.assertTrue(guide.startswith(f'---\nname: {SKILL.parent.name}\ndescription: '))
        pages = {node.text for node in ElementTree.parse(ROOT / 'sitemap.xml').findall('.//{*}loc')}
        links = {url.split('#')[0] for url in re.findall(r'\]\(([^)]+)\)', guide)}
        self.assertTrue(links <= pages, links - pages)
        for trip in ['kilimanjaro', 'safari', 'volcan-de-fuego']:
            self.assertIn(f'{ORIGIN}/{trip}#trip-panel-pricing', guide)
