"""Check portfolio/research local link targets and fragments without network access."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

class Links(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.links, self.ids = [], set()
        self.feed(text)
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if 'id' in values:
            self.ids.add(values['id'])
        if tag == 'a' and 'href' in values:
            self.links.append(values['href'])

root = Path(__file__).resolve().parents[1]
count = 0
for relative in ['portfolio/index.html', 'portfolio/resume.html', 'creative.html', 'career.html', 'group.html']:
    source = root / relative
    page = Links(source.read_text())
    for href in page.links:
        parsed = urlsplit(href)
        if parsed.scheme or parsed.netloc:
            continue
        target = (source.parent / unquote(parsed.path)).resolve() if parsed.path else source
        if target.is_dir():
            target /= 'index.html'
        assert target.exists(), (relative, href)
        if parsed.fragment and target.suffix == '.html':
            assert parsed.fragment in Links(target.read_text()).ids, (relative, href)
        count += 1
print(f'PASS — {count} local file and fragment links resolve')
