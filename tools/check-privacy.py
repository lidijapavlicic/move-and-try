#!/usr/bin/env python3
"""Check consent on adult public pages and independently verify opt-out-free pages.

NEXT, its legacy redirect and the shared calendar intentionally do not initialize
analytics at all. The two existing standalone utilities do not load optional
analytics; Activity Match has its own explicit submission flow, not GA.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import re, sys

root = Path(__file__).resolve().parents[1]
errors = []
NO_ANALYTICS = {'kids/index.html', 'calendar.html', 'hr/calendar.html',
                'app/experience/index.html', 'hr/activity-match.html'}
TRACKING = re.compile(r'googletagmanager\.com|google-analytics\.com|analytics\.google\.com|gtag\s*\(|fbq\s*\(|connect\.facebook\.net|clarity\.ms|hotjar\.com|doubleclick\.net|/consent\.(?:js|css)\b', re.I)
DIRECT_GA = re.compile(r'googletagmanager\.com/gtag/js|gtag\s*\(\s*["\']config["\']', re.I)
REMOTE_CSS = re.compile(r'(?:url\(\s*["\']?|@import\s+["\']?)(?:https?:)?//', re.I)
visited = set()

def check_source(text, name):
    if TRACKING.search(text):
        errors.append(f'{name}: analytics/consent loader on a no-analytics page')
    if REMOTE_CSS.search(text):
        errors.append(f'{name}: remote CSS asset on a no-analytics page')

class Assets(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in {'iframe', 'object', 'embed'}:
            errors.append(f'{self.path}: embedded content on a no-analytics page')
        for k in ('src', 'poster', 'srcset'):
            if k in a and a[k] and re.search(r'(?:^|[\s,])(?:https?:)?//', a[k], re.I):
                errors.append(f'{self.path}: external loaded resource {a[k]}')
        if tag == 'link' and any(v in (a.get('rel') or '').split() for v in ('stylesheet','preconnect','dns-prefetch','preload','modulepreload','prefetch','icon','manifest')):
            self.asset(a.get('href') or '', tag)
        if tag == 'script' and a.get('src'):
            self.asset(a['src'], tag)

    def asset(self, value, tag):
        if not value:
            return
        u = urlsplit(value)
        if u.scheme or u.netloc:
            errors.append(f'{self.path}: external {tag} {value}')
            return
        f = (root / u.path.lstrip('/')) if u.path.startswith('/') else (root / self.path).parent / u.path
        f = f.resolve()
        if f.suffix not in ('.js','.css') or f in visited:
            return
        visited.add(f)
        if not f.is_file() or root not in f.parents:
            errors.append(f'{self.path}: missing or invalid local asset {value}')
            return
        check_source(f.read_text(encoding='utf-8'), f.relative_to(root).as_posix())

for p in root.rglob('*.html'):
    rel = p.relative_to(root).as_posix()
    if rel.startswith(('editor/', '.github/')) or rel == 'write-for-the-journal.html':
        continue
    text = p.read_text(encoding='utf-8')
    if rel.startswith('next/') or rel in NO_ANALYTICS:
        check_source(text, rel)
        Assets(rel).feed(text)
        continue
    if DIRECT_GA.search(text):
        errors.append(f'{rel}: direct GA loader found')
    for asset in ('/consent.js','/consent.css'):
        if asset not in text:
            errors.append(f'{rel}: missing {asset}')
for x in errors:
    print('ERROR:', x)
print(f'Privacy check: {len(errors)} issue(s)')
sys.exit(bool(errors))
