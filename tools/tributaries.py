#!/usr/bin/env python3
"""Tributaries: draws the streams scene on /tributaries from STREAMS below, and links each room to the next.

Run after adding or removing a stream:  python3 tools/tributaries.py && python3 build.py
"""
def bez(p0,p1,p2,p3,t):
    u=1-t
    return tuple(u**3*p0[i]+3*u*u*t*p1[i]+3*u*t*t*p2[i]+t**3*p3[i] for i in range(2))
ICON={
'boat':'<svg viewBox="0 0 46 34"><path d="M4 20 C 12 31, 34 31, 42 20 Z" fill="#B98A5C" stroke="#4A3526" stroke-width="2"></path><line x1="23" y1="3" x2="23" y2="21" stroke="#4A3526" stroke-width="2"></line><path d="M24 4 L36 18 L24 18 Z" fill="#F5EEE1" stroke="#C9B99A" stroke-width="1"></path></svg>',
'leaf':'<svg viewBox="0 0 46 34"><path d="M6 25 C 10 8, 30 4, 41 7 C 39 22, 22 31, 6 25 Z" fill="#7E9A6B" stroke="#3E5A3A" stroke-width="1.6"></path><path d="M8 24 C 18 19, 28 13, 39 8" stroke="#DCE6D2" stroke-width="1.4" fill="none"></path></svg>',
'gold':'<svg viewBox="0 0 46 34"><path d="M6 25 C 10 8, 30 4, 41 7 C 39 22, 22 31, 6 25 Z" fill="#E8C77A" stroke="#8A6A2E" stroke-width="1.6"></path><path d="M8 24 C 18 19, 28 13, 39 8" stroke="#FFF3CF" stroke-width="1.4" fill="none"></path></svg>',
'paper':'<svg viewBox="0 0 46 34"><path d="M3 18 L43 18 L35 29 L11 29 Z" fill="#F5EEE1" stroke="#8C8178" stroke-width="1.5"></path><path d="M12 18 L23 3 L32 18 Z" fill="#E6E2F2" stroke="#8C8178" stroke-width="1.5"></path></svg>',
'seed':'<svg viewBox="0 0 46 34"><ellipse cx="23" cy="21" rx="12" ry="9" fill="#C9A36A" stroke="#6B4A34" stroke-width="1.6"></ellipse><path d="M10 18 C 13 9, 33 9, 36 18 Z" fill="#6B4A34"></path><line x1="23" y1="10" x2="26" y2="3" stroke="#6B4A34" stroke-width="2"></line></svg>',
}
# The streams, in the order they flow (top row first, then bottom row).
# (id, label, kind line, icon, filter classes). Icons: boat, leaf, gold, paper, seed.
# To add a stream: add its line here, add its <article id="..."> room inside <div class="rooms"> in
# source/Tributary.dc.html (copy an existing room; give it the same filter classes plus "room"),
# then run:  python3 tools/tributaries.py && python3 build.py
STREAMS = [
 ('great-simplification','The Great Simplification','Film','boat','k-watch'),
 ('spaceship-earth','Spaceship Earth','Podcast','leaf','k-listen'),
 ('planet-critical','Planet: Critical','Podcast and investigations','gold','k-listen k-read'),
 ('glenn-albrecht','Earth Emotions','Book','paper','k-read'),
 ('ecocivilization','Ecocivilization','Book','paper','k-read'),
 ('a-stone-made-of-circle','A Stone Made of Circle','Book','paper','k-read'),
 ('the-raven','The Raven','Newsletter','paper','k-read'),
 ('unearthodox','Unearthodox Deep Dives','Essays','paper','k-read'),
 ('planetary-health','Planetary health courses','Courses','seed','k-learn'),
 ('permaculture','Permaculture, in many voices','Podcast, recordings and guides','leaf','k-listen k-learn'),
 ('field-dialogues','Field Dialogues','Conversations and syntheses','leaf','k-listen k-read'),
 ('plant-voices','Voices for plants','Recorded talks and a film','leaf','k-watch k-listen'),
 ('voices-of-emergence','Voices of Emergence','Podcast, essays and learning journeys','leaf','k-listen k-read k-learn'),
 ('orienting','Which way is North?','Practices for finding your bearings','seed','k-learn'),
]

def layout(streams):
    """Spread the streams evenly: the first half (rounded up) along the top, the rest along the bottom."""
    nt = (len(streams) + 1) // 2
    top, bot = streams[:nt], streams[nt:]
    out = []
    for i, s in enumerate(top):
        x = 130 + (1300 * i / (len(top) - 1) if len(top) > 1 else 650)
        out.append(s + (round(x), True))
    for i, s in enumerate(bot):
        x = 220 + (1180 * i / (len(bot) - 1) if len(bot) > 1 else 590)
        out.append(s + (round(x), False))
    return out

items = layout(STREAMS)
def river_top(x):
    # approximate top bank y
    import math
    return 500 + 22*math.sin(x/260)
def river_bot(x):
    import math
    return 650 + 18*math.sin(x/300+1)
paths=[];spots=[];springs=[]
for n,(i,l,k,ic,cl,x,top) in enumerate(items):
    if top:
        p0=(x,70);p3=(x+8,river_top(x)+12);p1=(x+60,200);p2=(x-70,330)
        t=0.36 if n%2==0 else 0.62
    else:
        p0=(x,990);p3=(x-6,river_bot(x)-10);p1=(x-60,900);p2=(x+60,780)
        t=0.5
    sx,sy=bez(p0,p1,p2,p3,t)
    d=f'M{p0[0]:.0f} {p0[1]:.0f} C {p1[0]:.0f} {p1[1]:.0f}, {p2[0]:.0f} {p2[1]:.0f}, {p3[0]:.0f} {p3[1]:.0f}'
    paths.append(d)
    springs.append(p0)
    spots.append(f'<a class="spot {cl}" href="#{i}" style="left: {sx/16:.1f}%; top: {sy/10:.1f}%"><span class="spot-ic" aria-hidden="true"><span class="bob" style="display: block; width: 100%; height: 100%">{ICON[ic]}</span></span><span class="spot-l">{l}<i>{k}</i></span></a>')
svg=['<svg viewBox="0 0 1600 1000" aria-hidden="true" preserveAspectRatio="none">',
'<defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#231C4D"></stop><stop offset="0.45" stop-color="#0E2849"></stop><stop offset="1" stop-color="#174A5B"></stop></linearGradient>',
'<linearGradient id="triver" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2B6A7A"></stop><stop offset="0.7" stop-color="#3D8494"></stop><stop offset="1" stop-color="#9FD3DC"></stop></linearGradient>',
'<radialGradient id="tglow" cx="1" cy="0.57" r="0.35"><stop offset="0" stop-color="#E8C77A" stop-opacity="0.45"></stop><stop offset="1" stop-color="#E8C77A" stop-opacity="0"></stop></radialGradient></defs>',
'<rect width="1600" height="1000" fill="url(#tsky)"></rect>',
'<g fill="#F5EEE1"><circle cx="70" cy="40" r="2"></circle><circle cx="300" cy="24" r="1.6"></circle><circle cx="540" cy="48" r="2.2"></circle><circle cx="780" cy="20" r="1.5"></circle><circle cx="1020" cy="44" r="2"></circle><circle cx="1290" cy="26" r="1.7"></circle><circle cx="1540" cy="50" r="2"></circle></g>',
'<path d="M0 120 C 120 60, 220 110, 330 70 S 520 40, 640 90 S 860 50, 980 80 S 1200 40, 1320 86 S 1500 60, 1600 90 L1600 0 L0 0 Z" fill="#1A1640" opacity="0.7"></path>',
'<path d="M0 150 C 100 110, 200 140, 300 105 S 500 90, 600 128 S 800 96, 940 120 S 1150 90, 1300 124 S 1500 100, 1600 126 L1600 60 C 1450 40, 1300 70, 1150 50 S 800 60, 640 40 S 300 50, 0 70 Z" fill="#2A3A5E" opacity="0.6"></path>',
'<path d="M0 1000 L0 880 C 160 860, 320 900, 480 875 S 820 900, 1000 870 S 1350 900, 1600 880 L1600 1000 Z" fill="#123A4C" opacity="0.8"></path>',
]
for d in paths:
    svg.append(f'<path d="{d}" stroke="#2B6A7A" stroke-width="14" fill="none" stroke-linecap="round" opacity="0.75"></path>')
    svg.append(f'<path d="{d}" stroke="#9FD3DC" stroke-width="3" fill="none" stroke-linecap="round" class="sflow" opacity="0.8"></path>')
for (x,y) in springs:
    svg.append(f'<circle cx="{x}" cy="{y}" r="9" fill="#9FD3DC" opacity="0.85"></circle>')
svg.append('<path d="M0 500 C 300 462, 600 540, 900 502 S 1400 470, 1600 492 L1600 652 C 1400 640, 1200 684, 900 662 S 300 622, 0 668 Z" fill="url(#triver)"></path>')
svg.append('<rect width="1600" height="1000" fill="url(#tglow)"></rect>')
svg.append('<g fill="none" stroke="#DFF3F6" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"><path class="rflow" d="M0 560 C 300 530, 600 600, 900 566 S 1400 540, 1600 556"></path><path class="rflow" style="animation-delay: -4s" d="M0 610 C 300 585, 600 640, 900 615 S 1400 600, 1600 610"></path></g>')
svg.append('<text x="1180" y="590" fill="#F5EEE1" fill-opacity="0.8" font-family="Averia Serif Libre, Georgia, serif" font-style="italic" font-size="34">the Relational River</text>')
svg.append('<path d="M1500 575 l40 0 m-14 -12 l14 12 l-14 12" stroke="#F5EEE1" stroke-opacity="0.7" stroke-width="3" fill="none" stroke-linecap="round"></path>')
svg.append('</svg>')

import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
page = ROOT / 'source' / 'Tributary.dc.html'
t = page.read_text()
scene = '\n'.join(svg) + '\n' + ''.join(spots)
t, n = re.subn(r'<!--SCENE-->.*?<!--END SCENE-->', lambda m: '<!--SCENE-->\n' + scene + '\n<!--END SCENE-->', t, flags=re.S)
assert n == 1, 'scene markers not found'
# previous / next between rooms, in stream order
ids = [s[0] for s in STREAMS]; labels = {s[0]: s[1] for s in STREAMS}
for k, rid in enumerate(ids):
    start = t.find('id="' + rid + '"')
    assert start >= 0, 'no room for ' + rid
    a = t.find('<nav class="roomfoot" aria-label="More streams">', start)
    b = t.find('</nav>', a) + len('</nav>')
    pv, nx = ids[k - 1], ids[(k + 1) % len(ids)]
    nav = ('<nav class="roomfoot" aria-label="More streams"><a href="#' + pv + '">‹ ' + labels[pv] + '</a><a href="#streams">All the streams</a><a href="#' + nx + '">' + labels[nx] + ' ›</a></nav>')
    t = t[:a] + nav + t[b:]
page.write_text(t)
print(len(STREAMS), 'streams drawn into source/Tributary.dc.html')

