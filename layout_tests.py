"""Sanity checks for the paper layout. Run after python build.py."""
from html.parser import HTMLParser
from pathlib import Path
import unittest


class LayoutParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.sections = []
        self.controls = []
        self.in_worker = False

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if tag == 'div' and fields.get('class', '').startswith('sheet-section '):
            self.sections.append(fields['class'].split()[-1])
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


if __name__ == '__main__':
    unittest.main()
