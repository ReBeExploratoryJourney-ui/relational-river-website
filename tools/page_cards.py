#!/usr/bin/env python3
"""Make a River share card (og/page-<slug>.png) for every page, so links shared from RR
show the River itself, with the page's name, a short line and IRB's badge.

Needs rsvg-convert and RR's fonts installed locally.
    python3 tools/page_cards.py            # all pages
    python3 tools/page_cards.py riparian   # one page (by its address)
"""
import base64, math, random, re, subprocess, sys, textwrap
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
LOGO = base64.b64encode((ROOT / 'assets' / 'e8c0fc7b44ab44f6fd08f8a17c9a0149.png').read_bytes()).decode()
W, H = 1200, 630

def T(ls, x, y, size, lh, fill, family, weight='normal', style='normal', anchor='start', ls_=0, op=1):
    return ''.join(f'<text x="{x}" y="{y + i*lh}" font-family="{family}" font-size="{size}" font-weight="{weight}" font-style="{style}" fill="{fill}" fill-opacity="{op}" text-anchor="{anchor}" letter-spacing="{ls_}">{escape(l)}</text>' for i, l in enumerate(ls))

def C(t):  # the river's center line, left to right, meandering down a little
    x = -40 + t * (W + 80)
    y = 452 + 46 * math.sin(2 * math.pi * (t * 1.35 + 0.15)) + 40 * t
    return x, y

def N(t):
    a, b = C(max(0, t - .002)), C(min(1, t + .002)); dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy)
    return -dy / L, dx / L

def band(w0, w1, dy=0):
    ts = [i / 240 for i in range(241)]
    A, B = [], []
    for t in ts:
        (x, y), (nx, ny) = C(t), N(t); w = (w0 + (w1 - w0) * t) / 2
        A.append((x + nx * w, y + ny * w + dy)); B.append((x - nx * w, y - ny * w + dy))
    return 'M' + ' L'.join(f'{a:.1f} {b:.1f}' for a, b in A + B[::-1]) + ' Z'

def flow(off, t0, t1):
    ts = [t0 + i * (t1 - t0) / 80 for i in range(81)]
    return 'M' + ' L'.join(f'{C(t)[0] + N(t)[0]*off:.1f} {C(t)[1] + N(t)[1]*off:.1f}' for t in ts)

def art():
    r = random.Random(7)
    s = '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#231C4D"/><stop offset="0.5" stop-color="#0E2849"/><stop offset="1" stop-color="#174A5B"/></linearGradient>'
    s += '<linearGradient id="riv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2E7F93"/><stop offset="0.6" stop-color="#3C8FA3"/><stop offset="1" stop-color="#5FB2C2"/></linearGradient>'
    s += '<radialGradient id="moonglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F5EEE1" stop-opacity=".35"/><stop offset="1" stop-color="#F5EEE1" stop-opacity="0"/></radialGradient></defs>'
    s += f'<rect width="{W}" height="{H}" fill="url(#g)"/>'
    for _ in range(90):
        x, y = r.uniform(0, W), r.uniform(0, 360)
        s += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(.6, 1.9):.1f}" fill="#F5EEE1" fill-opacity="{r.uniform(.25, .85):.2f}"/>'
    # Moon, a waxing crescent
    s += '<circle cx="1062" cy="118" r="90" fill="url(#moonglow)"/><circle cx="1062" cy="118" r="38" fill="#F5EEE1"/><circle cx="1078" cy="108" r="34" fill="#16264A"/>'
    # far hills, then the riparian banks
    s += f'<path d="M0 410 C 160 360 260 380 380 352 C 520 320 640 372 780 348 C 920 324 1040 360 {W} 336 L {W} {H} L 0 {H} Z" fill="#14324F" fill-opacity=".85"/>'
    s += f'<path d="M0 438 C 200 400 330 430 480 408 C 640 384 760 432 920 410 C 1040 394 1120 418 {W} 404 L {W} {H} L 0 {H} Z" fill="#1E4A4F"/>'
    s += f'<path d="{band(108, 190, 10)}" fill="#0B1F38" fill-opacity=".5"/>'
    s += f'<path d="{band(96, 176)}" fill="url(#riv)"/>'
    for off, op, w, da in [(-30, .55, 2.4, '70 34'), (-12, .35, 1.6, '110 46'), (8, .5, 2.2, '50 30'), (28, .3, 1.5, '90 40')]:
        s += f'<path d="{flow(off, 0, 1)}" fill="none" stroke="#9FD3DC" stroke-opacity="{op}" stroke-width="{w}" stroke-dasharray="{da}" stroke-linecap="round"/>'
    # reeds and small trees along the near bank
    for k in range(26):
        t = r.uniform(0.02, 0.98); (x, y), (nx, ny) = C(t), N(t); w = (96 + 80 * t) / 2 + 10
        bx, by = x - nx * w, y - ny * w
        if r.random() < .35:
            s += f'<circle cx="{bx:.0f}" cy="{by-14:.0f}" r="{r.uniform(9, 15):.0f}" fill="#4F7A45" fill-opacity=".9"/><rect x="{bx-1.5:.0f}" y="{by-6:.0f}" width="3" height="10" fill="#2F2B28" fill-opacity=".6"/>'
        else:
            for j in range(3):
                s += f'<path d="M{bx+j*4-4:.0f} {by+2:.0f} q {r.uniform(-4,4):.0f} -12 {r.uniform(-6,6):.0f} -{r.uniform(16,26):.0f}" stroke="#7FA36B" stroke-width="2" fill="none" stroke-linecap="round"/>'
    return s

def card(slug, name, line):
    t = textwrap.wrap(name, 22)[:2]
    sub = textwrap.wrap(line, 58)[:2]
    ty = 196 if len(t) == 1 else 172
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
    svg += art()
    svg += f'<image x="64" y="46" width="78" height="78" xlink:href="data:image/png;base64,{LOGO}"/>'
    svg += T(['RELATIONAL RIVER'], 158, 80, 20, 0, '#E8C77A', 'Jost', '600', ls_=3)
    svg += T(['from the Institute of Relational Being'], 158, 106, 17, 0, '#CFE1E4', 'Averia Serif Libre', style='italic', op=.85)
    svg += T(t, 68, ty, 70, 78, '#F5EEE1', 'Averia Serif Libre', 'bold')
    svg += T(sub, 70, ty + (len(t) - 1) * 78 + 52, 27, 37, '#CFE1E4', 'Averia Serif Libre', style='italic')
    svg += T(['relationalriver.org' + ('/' + slug if slug else '')], W - 60, H - 28, 22, 0, '#F5EEE1', 'Jost', '600', anchor='end', op=.92)
    svg += '</svg>'
    p = Path('/tmp') / f'pagecard-{slug or "home"}.svg'
    p.write_text(svg)
    out = ROOT / 'og' / f'page-{slug or "home"}.png'
    subprocess.run(['rsvg-convert', '-w', str(W), '-h', str(H), str(p), '-o', str(out)], check=True)
    return out

CARDS = {
    '': ('The Relational River', 'Small, gentle ways to notice and care for the living world around you, wherever you are.'),
    'flow': ('The whole River', 'Every part of the Relational River on one map, from the Source to the Ocean.'),
    'source': ('The Source', 'A minute of gentle questions to find a good first place to visit.'),
    'boat': ('Your Boat', 'Your own private space on the River, for the practices, places and people you want to come back to.'),
    'local-currents': ('Local currents', 'Groups and circles already tending the place you live.'),
    'ocean': ('The Ocean', 'Place-based projects and wellsprings around the world.'),
    'hylo': ('Gathering on Hylo', 'Where the River’s circles meet, talk and organize.'),
    'waterfall': ('The Waterfall', 'Offer an idea to the falls and see which streams it might feed.'),
    'channels': ('Channels', 'Ways to help, from small to large.'),
    'tributaries': ('Tributaries', 'Films, talks and readings that help these times make sense.'),
    'capital-journey': ('The Capital journey', 'A journey about money as part of the living world.'),
    'wooville': ('Wooville', 'Take the ferry to a small town of mystical and magical offerings.'),
    'swimming-hole': ('The Swimming Hole', 'Swim at your own depth with the polycrisis and the metacrisis.'),
    'canyon': ('The Canyon', 'The names people have given this time, from the Anthropocene to the Symbiocene.'),
    'watershed': ('The Watershed', 'Sustainability, and where it flows: from the seventh generation to regeneration and relationship.'),
    'radio': ('The ‘I don’t know’ Radio Show', 'Talk and songs from the Institute of Relational Being, live and to listen again.'),
    'oxbow': ('The Oxbow', 'A quiet bend for speaking plainly and gently about death and dying, of salmon, trees, the Beings we love, and ourselves.'),
    'newcomer': ('Meeting the Newcomer', 'Who is arriving? Meeting AI with curiosity, honesty and care, neither worship nor panic.'),
    'driftline': ('The Driftline', 'Who belongs here? Native, invasive and naturalized Beings, and the most traveled species of all.'),
    'retting-pond': ('The Retting Pond', 'Who are you wearing? The Beings and hands in our clothes, and clothing grown close to home.'),
    'streams': ('Streams', 'Small practices for ordinary days, like sitting with a tree or listening to water.'),
    'lakes': ('Lakes', 'Circles, fellowships and retreats where people slow down together.'),
    'eddies': ('Eddies', 'Places to pause and rest, for grief, gratitude and turning points.'),
    'estuary': ('The Estuary', 'Where personal change meets workplaces, schools and councils.'),
    'canal': ('The Canal', 'Guided paths toward deeper learning, one stage at a time.'),
    'harbour': ('The Harbour', 'Boats opened to connecting and collaborating on the River.'),
    'confluences': ('Confluences', 'Kindred websites and networks that help people find each other.'),
    'ways-in': ('Ways in', 'Short, light ways to start, from El Niño to the night sky.'),
    'delta': ('The Delta', 'Where all the waters meet: justice for people and the living world.'),
    'riparian': ('The Riparian', 'The living edge where water meets land, and a journey into kinship with a Being near you.'),
    'groundwater': ('Groundwater', 'The hidden connections between projects and places, as RR notices them.'),
    'ways-of-seeing': ('Ways of seeing', 'Short, friendly lessons on ways to see change.'),
    'ai': ('How RR uses AI', 'Where AI helps behind the scenes, where it does not, and why.'),
    'springs': ('Springs', 'Talks, outings, courses and gatherings you can join soon, many of them free.'),
    'islands': ('Islands of coherence', 'Steady, kind places in turbulent times, and how they connect.'),
    'privacy': ('Privacy', 'How the Relational River cares for your information.'),
    'well': ('The Well', 'Offer what you can give, and ask for what you need.'),
    'lunar-journal': ('A lunar journal page', 'Twenty-nine nights with Moon, to print and sketch.'),
    'scroll': ('A scroll for you', 'An invitation to the Relational River, and clues to somewhere quiet.'),
    'wyrdos-bay': ('Wyrdos Bay', 'A quiet cove beyond the fog.'),
    'river-words': ('River words', 'Plain, one-sentence meanings for the River’s own words.'),
    'moon': ('Moon', 'Moon moves the waters, and we are water too.'),
    'becoming-quest': ('The Becoming Quest', 'A Solstice quest with Raven: seven waters, and what you are becoming.'),
}

def short(desc):
    d = re.split(r'(?<=[.!?])\s', desc.strip())[0]
    d = re.sub(r'^[^:]{0,40}:\s*', '', d) if ':' in d[:40] else d
    return d[0].upper() + d[1:] if d else d

if __name__ == '__main__':
    import build
    want = set(sys.argv[1:])
    for name, (out_file, url, desc) in build.PAGES.items():
        slug = url.strip('/')
        if want and slug not in want and name not in want:
            continue
        src = (ROOT / 'source' / f'{name}.dc.html').read_text()
        title = re.search(r'<title>(.*?)</title>', src, re.S).group(1).strip()
        nm = title.split(':', 1)[1].strip() if ':' in title else 'The Relational River'
        nm = nm[0].upper() + nm[1:]
        nm, line = CARDS.get(slug, (nm, short(desc)))
        card(slug, nm, line)
        print('made', slug or 'home', '·', nm)
