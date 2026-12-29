#!/usr/bin/env python3
"""The Lighthouse and the illuminated vessel.

Each week, in tandem with the Springs Substack issue, RR's Lighthouse beams onto one
sailing ship on the River map (top left of /flow). The ship carries the name or logo of
that week's River Illumination on their sail, and leads to /vessel, a page with a
handful of highlights and ways to engage.

Each week (the scheduled Springs run does this):
  1. Move the current VESSEL into PAST (newest first), keeping only name, short, href,
     week, issue and issueHref.
  2. Replace VESSEL with this week's Illumination, written in RR's voice, every claim and
     link checked on the organization's own pages. Logo only if the organization offers
     one publicly (or Joe provides it): save it in assets/ named by its md5 and refer to
     it as /_blob/<md5>; otherwise leave 'logo' empty and the sail shows 'short'.
     Give it a short 'cardLine' too (one line in RR's voice for the Substack illumination picture,
     made with substack/covers/illumination.js; see substack/README.md).
  3. Run:  python3 tools/lighthouse.py && python3 build.py

It writes data/lighthouse.json and refreshes the copy embedded in each page that holds
/*LIGHTHOUSE*/ ... /*END LIGHTHOUSE*/ (the River map and the vessel page).
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

VESSEL = {
    'week': '2026-12-29',
    'issue': 6,
    'issueHref': '',
    'name': 'Liflad, with Zoe Gilbertson',
    'short': 'Liflad',
    'host': 'A not-for-profit design lab in South Devon',
    'cardLine': 'Helping flax and linen come home to Devon, from soil to cloth and back to soil.',
    'logo': '',
    'logoAlt': 'Liflad',
    'href': 'https://www.liflad.co.uk/',
    'lead': 'Liflad takes their name from the Old English for “course of life”, the word that grew into “livelihood”. Zoe Gilbertson, a designer and ecologist, a Schumacher College graduate, a 2023 Churchill Fellow and a friend of IRB, began Liflad CIC as, in her words, “my response to the unfolding polycrises we are all grappling with”: a not-for-profit lab, “an emergent container for creativity and practice”, rethinking livelihoods around fundamental human needs and growing “non-extractive supply chains from our own land, on our own land.” Much of that work is flax: the small blue-flowered plant whose stems become linen, grown, retted and spun with neighbors, so clothing can come from the place it is worn.',
    'highlights': [
        {
            'title': 'Devon Grows Flax',
            'text': 'A collaboration of Transition Town Totnes and Liflad, helping communities learn heritage skills and connect to each other through flax, to “uncover, revive and embed heritage flax culture throughout Devon.” There are ways in even with no land: a flax steward group, spinning, heritage research.',
            'href': 'https://www.transitiontowntotnes.org/project-groups/devon-grows-flax',
            'cta': 'See how to take part',
        },
        {
            'title': 'Common Cloth Works',
            'text': 'A new venture on a farm in South Devon, offering “infrastructure and inspiration in equal measure”: showing how agroecological textiles can be grown and made, from flax fiber to yarn, cloth and clothing.',
            'href': 'https://liflad.substack.com/p/introducing-common-cloth-works',
            'cta': 'Read Introducing Common Cloth Works',
        },
        {
            'title': 'Why Liflad began',
            'text': 'Zoe’s own telling of how Liflad came to be, and why livelihoods might be rooted in needs rather than wants, in land and in community.',
            'href': 'https://liflad.substack.com/p/why-did-i-begin-liflad',
            'cta': 'Read Zoe’s story',
        },
        {
            'title': 'Bioregional resilience through bast fibers',
            'text': 'Zoe’s Churchill Fellowship gathered small-scale, cooperative ways of growing and processing flax, hemp and nettle, knowledge to be shared globally and applied locally.',
            'href': 'https://churchillfellowship.org/ideas-experts/fellows-directory/zoe-gilbertson/',
            'cta': 'See Zoe’s Fellowship',
        },
        {
            'title': 'The Retting Pond, on the River',
            'text': 'RR’s journey into what we wear, from soil back to soil, where Liflad, Fibershed and many others are thanked.',
            'href': 'RettingPond.dc.html',
            'cta': 'Wander the Retting Pond',
        },
    ],
    'question': 'What are you wearing right now, and where did their fibers grow?',
}

# Earlier vessels, newest first: name, short, href, week, issue, issueHref.
PAST = [
    {'name': 'Hylo', 'short': 'Hylo', 'href': 'https://www.hylo.com/', 'week': '2026-12-22', 'issue': 5, 'issueHref': ''},
    {'name': 'Global Alliance for the Rights of Nature (GARN)', 'short': 'GARN', 'href': 'https://www.garn.org/', 'week': '2026-12-15', 'issue': 4, 'issueHref': ''},
    {'name': 'More-Than-Human Life (MOTH) Program', 'short': 'MOTH', 'href': 'https://mothrights.org', 'week': '2026-12-08', 'issue': 3, 'issueHref': 'https://onrelationalbeing.substack.com/p/springs-from-the-relational-river-883'},
    {'name': 'Planet: Critical', 'short': 'Planet: Critical', 'href': 'https://www.planetcritical.com/', 'week': '2026-12-01', 'issue': 2, 'issueHref': ''},
    {'name': 'Siendo Naturaleza', 'short': 'Siendo Naturaleza', 'href': 'https://www.siendonaturaleza.com/', 'week': '2026-11-23', 'issue': 1, 'issueHref': ''},
]


def main():
    data = {'vessel': VESSEL, 'past': PAST}
    out = ROOT / 'data' / 'lighthouse.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
    block = '/*LIGHTHOUSE*/' + json.dumps(data, ensure_ascii=False) + '/*END LIGHTHOUSE*/'
    pages = []
    for page in sorted((ROOT / 'source').glob('*.dc.html')):
        t = page.read_text()
        t2, n = re.subn(r'/\*LIGHTHOUSE\*/.*?/\*END LIGHTHOUSE\*/', lambda m: block, t, flags=re.S)
        if n:
            page.write_text(t2)
            pages.append(page.name.split('.')[0])
    print(f"Vessel: {VESSEL['name']} (issue {VESSEL['issue']}) written to data/lighthouse.json and", ', '.join(pages) or 'no pages')


if __name__ == '__main__':
    main()
