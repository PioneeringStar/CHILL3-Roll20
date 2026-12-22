"""Sanity checks for the paper layout. Run after python build.py."""
from html.parser import HTMLParser
from pathlib import Path
import unittest
import json
from macro_catalog import CHECKS, check_identifier


class LayoutParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sections = []
        self.controls = []
        self.in_worker = False
        self.buttons = []

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == 'div' and fields.get('class', '').startswith('sheet-section '):
            self.sections.append(fields['class'].split()[-1])
        if tag == 'button':
            self.buttons.append(fields)
        if tag in ('input', 'textarea', 'button', 'select'):
            self.controls.append((tag, fields.get('name'), fields.get('type'),
                                  fields.get('value'), 'readonly' in fields))


class LayoutTests(unittest.TestCase):
    def setUp(self):
        self.parser = LayoutParser()
        self.parser.feed(Path(__file__).with_name('sheet.html').read_text())

    def test_layout_order(self):
        self.assertEqual(self.parser.sections, [
            'sheet-checks', 'sheet-pools', 'sheet-attributes', 'sheet-skills',
            'sheet-specialties', 'sheet-condition', 'sheet-equipment',
            'sheet-combat', 'sheet-art', 'sheet-edges', 'sheet-creation'
        ])

    def test_identity_fields(self):
        controls = {name for _, name, *_ in self.parser.controls}
        for name in ('character_name', 'player', 'nationality', 'age', 'height',
                     'weight', 'eye_colour', 'hair_colour', 'handedness'):
            self.assertIn('attr_' + name, controls)

    def test_named_macros_and_legacy_aliases(self):
        rolls = [b for b in self.parser.buttons if b.get('type') == 'roll']
        names = [b['name'].casefold() for b in rolls]
        self.assertEqual(len(names), len(set(names)))
        for key in CHECKS:
            visible = next(b for b in rolls if b['name'] == 'roll_' + check_identifier(key))
            legacy = next(b for b in rolls if b['name'] == 'roll_' + key)
            self.assertEqual(visible['value'], legacy['value'])
            self.assertEqual(legacy.get('class'), 'sheet-legacy-roll')
            self.assertNotEqual(visible.get('class'), 'sheet-legacy-roll')
        stu = next(b for b in rolls if b['name'] == 'roll_stu')
        self.assertEqual(stu.get('class'), 'sheet-legacy-roll')
        hidden_native = [b for b in self.parser.buttons if b.get('class') == 'sheet-native-duplicate']
        self.assertEqual(len(hidden_native), len(CHECKS)-1)
        speciality = next(b for b in self.parser.buttons if b.get('name') == 'act_check')
        self.assertNotIn('class', speciality)

    def test_shared_macro_manifest(self):
        entries = json.loads(Path(__file__).with_name('shared-macros.json').read_text(encoding='utf-8'))
        self.assertEqual(len(entries), len(CHECKS))
        self.assertEqual(len({e['name'] for e in entries}), len(entries))
        for e in entries:
            self.assertEqual(e['visible_to'], 'All Players')
            self.assertFalse(e['token_action'])
            self.assertTrue(e['action'].startswith(('!chill check selected ', '!chill sense selected')))

if __name__ == '__main__':
    unittest.main()
