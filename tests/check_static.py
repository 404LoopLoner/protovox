"""Dependency-free static checks for site resources, anchors and duplicate IDs."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import sys
class Parser(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags=[]
        self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag,dict(attrs)))
root=Path(__file__).resolve().parent.parent
pages={p:Parser(p).tags for p in root.glob('*.html')}
errors=[]
for p,tags in pages.items():
    ids=Counter(d['id'] for _,d in tags if 'id' in d)
    errors.extend(f'{p.name}: duplicate id {i}' for i,n in ids.items() if n>1)
    for tag,d in tags:
        if tag not in ('a','link','img','script'):continue
        v=d.get('href') or d.get('src')
        if not v: continue
        u=urlparse(v)
        if u.scheme or u.netloc: continue
        target=(p.parent/u.path).resolve() if u.path else p
        if not target.exists():errors.append(f'{p.name}: missing resource {v}')
        elif u.fragment and target in pages and not any(x.get('id')==u.fragment for _,x in pages[target]):
            errors.append(f'{p.name}: missing anchor {v}')
if errors:
    print('\n'.join(errors));sys.exit(1)
print(f'PASS: {len(pages)} pages, local links and unique element IDs')
