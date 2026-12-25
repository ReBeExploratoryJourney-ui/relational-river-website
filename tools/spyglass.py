#!/usr/bin/env python3
"""The spyglass: what can be found on the River, gathered into data/spyglass.json for js/spyglass.js.

Run by build.py on every build. For each open page of the River it keeps a name, a line about it, where the
page sits on the River map (from js/companion.js) and the words on the page; and it lists the things with
names of their own: springs, wellsprings, threads and River words. Quiet pages (the Bay, the Boat, previews)
are never listed, so the spyglass cannot give away what is meant to be found another way.

    python3 tools/spyglass.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'source'

# Pages that are not drawn on the River map are looked for beside the water they belong with.
NEAR = {'/hylo': '/confluences', '/capital-journey': '/estuary', '/radio': '/tributaries', '/wooville': '/harbour', '/canal': '/channels',
        '/ways-in': '/source', '/ways-of-seeing': '/tributaries', '/ai': '/source', '/privacy': '/source', '/lunar-journal': '/moon',
        '/becoming-quest': '/source', '/work-with-irb': '/confluences', '/watershed-guide': '/watershed', '/quest-guide': '/source',
        '/river-words': '/source', '/vessel': '/springs'}

STOP = set('''the and for with that this from are was were you your our their they them his her its but not all any can
has have had will would could should about into over under more most than then there here what when where which who whom
how why also each such some many much very just only own out off per via yes may one two three also been being both
because between during before after above below again once does did doing these those too can't don't it's i'm we're
river relational back whole open see read visit find look'''.split())


def words(text):
    text = html.unescape(text).lower().replace('’', "'")
    out = []
    for w in re.findall(r"[a-zà-ÿ][a-zà-ÿ'-]{2,22}", text):
        w = w.strip("'-")
        if len(w) >= 3 and w not in STOP:
            out.append(w)
    return out


def page_text(src):
    """The words a visitor can meet on a page: its template text, and the sentences kept in its script."""
    body = re.search(r'<x-dc>(.*?)</x-dc>', src, re.S).group(1)
    body = re.sub(r'<helmet>.*?</helmet>', ' ', body, flags=re.S)
    body = re.sub(r'<header.*?</header>', ' ', body, flags=re.S)   # the menu is the same everywhere
    body = re.sub(r'<footer.*?</footer>', ' ', body, flags=re.S)
    body = re.sub(r'<svg.*?</svg>', ' ', body, flags=re.S)
    body = re.sub(r'\{\{.*?\}\}', ' ', body)
    text = re.sub(r'<[^>]+>', ' ', body)
    script = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', src, re.S)
    if script:
        # Sentences and names inside the page's own data: quoted strings with a space or a capital letter in them.
        for m in re.finditer(r"'((?:[^'\\\n]|\\.){4,2000})'", script.group(1)):
            t = m.group(1)
            if re.search(r'[#{};=<>]|https?:|\.dc\.html|^\s*[a-z-]+\s*$', t):
                continue
            if ' ' in t or re.match(r'[A-Z]', t):
                text += ' ' + t
    return text


def main(pages=None, quiet=None):
    if pages is None:
        import importlib.util
        spec = importlib.util.spec_from_file_location('build', ROOT / 'build.py')
        b = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(b)
        pages, quiet = b.PAGES, b.QUIET
    comp = (ROOT / 'js' / 'companion.js').read_text()
    node = {m.group(1): [int(m.group(3)), int(m.group(4))] for m in re.finditer(r"'(/[a-z-]*)': \['([^']*)', (\d+), (\d+)\]", comp)}
    out_pages, bags = [], []
    for name, (_file, url, desc) in pages.items():
        if url in quiet or 'preview' in url or url == '/':
            continue
        src = (SRC / (name + '.dc.html')).read_text()
        title = re.search(r'<title>(.*?)</title>', src).group(1)
        title = html.unescape(re.sub(r'^Relational River:\s*', '', title)).strip()
        title = re.sub(r'\s*·\s*Relational River$', '', title)
        title = 'The whole River' if url == '/flow' else title[0].upper() + title[1:]
        h1 = re.search(r'<h1[^>]*>(.*?)</h1>', src, re.S)
        h1 = html.unescape(re.sub(r'<[^>]+>|\{\{.*?\}\}', '', h1.group(1))).strip() if h1 else ''
        bag = set(words(page_text(src)))
        bags.append(bag)
        out_pages.append({'t': title, 'h': h1, 'u': url, 'd': desc, 'at': node.get(url) or node.get(NEAR.get(url, ''), [50, 45])})
    # Words found on nearly every page say nothing about where to look.
    common = {w for w in set().union(*bags) if sum(w in b for b in bags) > len(bags) * 0.6}
    for p, bag in zip(out_pages, bags):
        p['w'] = ' '.join(sorted(bag - common))

    things = []
    springs = json.loads((ROOT / 'data' / 'springs.json').read_text())['springs']
    for s in springs:
        things.append({'n': s['title'], 'k': 'A spring', 'by': s.get('host', ''), 'u': '/springs?spring=' + s['id'], 'p': '/springs', 'x': ' '.join(words(s.get('text', '') + ' ' + s.get('kind', '')))})
    for p in json.loads((ROOT / 'data' / 'partners.json').read_text())['partners']:
        things.append({'n': p['name'], 'k': 'A wellspring', 'by': p.get('place', ''), 'u': '/ocean#isle-' + re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', p['name'].lower()))[:60], 'p': '/ocean', 'x': ' '.join(words(p.get('text', '') + ' ' + p.get('theme', '')))})
    for t in json.loads((ROOT / 'data' / 'threads.json').read_text())['threads']:
        things.append({'n': t['title'], 'k': 'A thread', 'by': ', '.join(o[0] for o in t.get('orgs', [])[:3]), 'u': '/groundwater#thread-' + t['id'], 'p': '/groundwater', 'x': ' '.join(words(t.get('text', '')))})
    rw = (ROOT / 'js' / 'river-words.js').read_text()
    for m in re.finditer(r"\['([a-z0-9-]+)', '((?:[^'\\]|\\.)+)', '[a-z]+', '((?:[^'\\]|\\.)+)'", rw):
        things.append({'n': m.group(2).replace("\\'", "'"), 'k': 'A River word', 'by': '', 'u': '/river-words#' + m.group(1), 'p': '/river-words', 'x': ' '.join(words(m.group(3)))})

    seen, uniq = set(), []
    for t in things:
        key = (t['k'], t['n'].lower())
        if key not in seen:
            seen.add(key)
            uniq.append(t)
    things = uniq
    data = {'pages': out_pages, 'things': things}
    target = ROOT / 'data' / 'spyglass.json'
    target.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    print('spyglass:', len(out_pages), 'pages,', len(things), 'things,', target.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
