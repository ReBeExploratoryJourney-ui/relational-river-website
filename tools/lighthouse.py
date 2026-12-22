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
     link checked on the organisation's own pages. Logo only if the organisation offers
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
    'week': '2026-12-22',
    'issue': 5,
    'issueHref': '',
    'name': 'Hylo',
    'short': 'Hylo',
    'host': 'Stewarded by Terran Collective',
    'cardLine': 'Social coordination for a thriving planet: open source, community-governed, and home to IRB’s own group.',
    'logo': '/_blob/74c5a9c3f43c382db201f0f4c3cf55dd',
    'logoAlt': 'Hylo',
    'href': 'https://www.hylo.com/',
    'lead': 'Hylo is, in their own words, “the prosocial coordination platform for purpose-driven groups”: a place “where people get organized, stay connected, and grow together.” Maintained by Terran Collective, Hylo is “open source, non-profit, and community-governed”, and their agreements say Hylo’s development “is guided by its purpose, not profit.” Many of the groups RR meets along the River gather there, and so does the Institute of Relational Being.',
    'highlights': [
        {
            'title': 'IRB’s own group on Hylo',
            'text': 'Where collaborators meet, share springs and wonder together. Anyone is welcome.',
            'href': 'https://www.hylo.com/groups/institute-of-relational-being',
            'cta': 'Join IRB’s group',
        },
        {
            'title': 'Built for the places you live',
            'text': 'Hylo’s map lets a group see itself spatially, “find what’s near you”, and Hylo hopes to “support the development of thriving and resilient bioregions”.',
            'href': 'https://hylozoic.gitbook.io/hylo/about/bioregional-vision',
            'cta': 'Read Hylo’s bioregional vision',
        },
        {
            'title': 'A commons, tended together',
            'text': 'Hylo’s agreements ask everyone to “contribute, don’t just consume”, with “no black-box algorithms”: “This is a commons, and it gets better when everyone tends it.”',
            'href': 'https://hylo.com/agreements',
            'cta': 'Read Hylo’s agreements',
        },
        {
            'title': 'Start a group of your own',
            'text': 'Groups, events with RSVPs, offers and requests, projects and chat, on the web and on iPhone and Android. Free to start.',
            'href': 'https://hylo.com/about',
            'cta': 'Learn about Hylo',
        },
        {
            'title': 'Hylo on the River',
            'text': 'RR’s own page for the circles that meet and organise on Hylo.',
            'href': 'Hylo.dc.html',
            'cta': 'See Hylo on the River',
        },
    ],
    'question': 'Who near you is already tending the place you live, and how might you find each other?',
}

# Earlier vessels, newest first: name, short, href, week, issue, issueHref.
PAST = [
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
