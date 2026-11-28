#!/usr/bin/env python3
"""Make share cards (og/<slug>.png) and printable posters (posters/<slug>.pdf) for each inlet.

Needs rsvg-convert, the qrcode package, and the River's fonts installed locally.
    python3 tools/inlet_cards.py /tmp/inlets.json
"""
import json, subprocess, sys, textwrap, base64
from pathlib import Path
from xml.sax.saxutils import escape
import qrcode, qrcode.image.svg

ROOT = Path(__file__).resolve().parent.parent
LOGO = base64.b64encode((ROOT / 'assets' / 'e8c0fc7b44ab44f6fd08f8a17c9a0149.png').read_bytes()).decode()
data = json.loads(Path(sys.argv[1]).read_text())

def wrap(t, n):
    return textwrap.wrap(t, n)

def lines(ls, x, y, size, lh, fill, family, weight='normal', style='normal', anchor='start'):
    return ''.join(f'<text x="{x}" y="{y + i*lh}" font-family="{family}" font-size="{size}" font-weight="{weight}" font-style="{style}" fill="{fill}" text-anchor="{anchor}">{escape(l)}</text>' for i, l in enumerate(ls))

WAVES = '<path d="M0 {y} C 160 {a}, 320 {b}, 480 {y} S 800 {a}, 960 {y} S 1280 {b}, 1440 {y}" fill="none" stroke="#9FD3DC" stroke-opacity="{o}" stroke-width="{w}" stroke-linecap="round"/>'

def og(slug, d):
    t = wrap(d['title'], 30)[:3]
    sub = wrap(d['sub'], 62)[:2]
    ty = 250 if len(t) == 3 else 285
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#231C4D"/><stop offset="0.45" stop-color="#0E2849"/><stop offset="1" stop-color="#174A5B"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
{WAVES.format(y=560, a=530, b=590, o=0.35, w=3)}{WAVES.format(y=590, a=570, b=612, o=0.2, w=2)}
<rect x="70" y="92" width="{len(d['kicker'])*13+44}" height="44" rx="20" fill="{d['bg']}"/>
{lines([d['kicker'].upper()], 92, 122, 20, 0, '#2F2B28', 'Jost', '600')}
{lines(t, 70, ty, 64, 74, '#F5EEE1', 'Averia Serif Libre', 'bold')}
{lines(sub, 72, ty + len(t)*74 + 10, 26, 36, '#CFE1E4', 'Averia Serif Libre', 'normal', 'italic')}
<image x="1030" y="70" width="100" height="100" xlink:href="data:image/png;base64,{LOGO}"/>
{lines(['relationalriver.org/' + slug], 1130, 590, 24, 0, '#E8C77A', 'Jost', '600', 'normal', 'end')}
</svg>'''
    p = Path('/tmp') / f'og-{slug}.svg'
    p.write_text(svg)
    subprocess.run(['rsvg-convert', '-w', '1200', '-h', '630', str(p), '-o', str(ROOT / 'og' / f'{slug}.png')], check=True)

def qr_path(url):
    q = qrcode.QRCode(border=0, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data(url); q.make(fit=True)
    m = q.get_matrix(); n = len(m)
    rects = ''.join(f'<rect x="{x}" y="{y}" width="1.02" height="1.02"/>' for y, row in enumerate(m) for x, v in enumerate(row) if v)
    return n, rects

def poster(slug, d):
    W, H = 595, 842  # A4 in points
    url = 'https://relationalriver.org/' + slug
    n, rects = qr_path(url)
    t = wrap(d['title'], 20)[:4]
    sub = wrap(d['sub'], 44)[:3]
    qs = 170
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}pt" height="{H}pt" viewBox="0 0 {W} {H}">
<rect width="{W}" height="{H}" fill="#F5EEE1"/>
<rect x="28" y="28" width="{W-56}" height="{H-56}" rx="26" fill="none" stroke="#2F2B28" stroke-width="1.4" stroke-dasharray="2 6"/>
<path d="M28 {H-190} C 150 {H-215}, 260 {H-165}, 380 {H-192} S 540 {H-210}, {W-28} {H-188} L {W-28} {H-28} L 28 {H-28} Z" fill="{d['bg']}"/>
<image x="56" y="58" width="56" height="56" xlink:href="data:image/png;base64,{LOGO}"/>
{lines(['RELATIONAL RIVER'], 124, 92, 15, 0, '#2F2B28', 'Jost', '600')}
{lines([d['kicker'].upper()], 56, 168, 15, 0, '#5A524B', 'Jost', '600')}
{lines(t, 56, 222, 44, 52, '#2F2B28', 'Averia Serif Libre', 'bold')}
{lines(sub, 56, 222 + len(t)*52 + 18, 19, 27, '#2F2B28', 'Averia Serif Libre', 'normal', 'italic')}
<rect x="{W-56-qs-16}" y="{H-56-qs-16-30}" width="{qs+32}" height="{qs+32}" rx="18" fill="#FFFFFF"/>
<g transform="translate({W-56-qs} {H-56-qs-30}) scale({qs/n})" fill="#2F2B28">{rects}</g>
{lines(['Scan to begin, or visit'], 56, H-122, 17, 0, '#2F2B28', 'Jost', '600')}{lines(['relationalriver.org/' + slug], 56, H-98, 14 if len(slug) > 14 else 17, 0, '#2F2B28', 'Jost', '600')}
{lines(['A free, open commons tended by the Institute of Relational Being.'], 56, H-56, 11, 0, '#2F2B28', 'Jost')}
</svg>'''
    p = Path('/tmp') / f'poster-{slug}.svg'
    p.write_text(svg)
    subprocess.run(['rsvg-convert', '-f', 'pdf', str(p), '-o', str(ROOT / 'posters' / f'{slug}.pdf')], check=True)
    subprocess.run(['rsvg-convert', '-w', '600', str(p), '-o', f'/tmp/poster-{slug}.png'], check=True)

for slug, d in data.items():
    og(slug, d)
    poster(slug, d)
    print('made', slug)
