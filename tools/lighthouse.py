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
    'week': '2026-12-15',
    'issue': 4,
    'issueHref': '',
    'name': 'Global Alliance for the Rights of Nature (GARN)',
    'short': 'GARN',
    'host': 'A worldwide network, since 2010',
    'cardLine': 'Speaking for rivers, forests, oceans and the Beings who live in them, and, this month, for Antarctica.',
    'logo': '/_blob/640cf813f3a9605601a3665a303aa9f3',
    'logoAlt': 'GARN, Global Alliance for the Rights of Nature',
    'href': 'https://www.garn.org/',
    'lead': 'GARN is, in their own words, “a network of organizations and individuals committed to the implementation of legal systems” that respect and enforce the Rights of Nature. GARN founded and holds the International Rights of Nature Tribunal, where people speak for rivers, forests, oceans and the Beings who live in them.',
    'highlights': [
        {
            'title': 'Antarctica’s day in court',
            'text': 'In Cape Town, during Antarctica Week, the 7th International Rights of Nature Tribunal heard the Antarctica Case, with witnesses speaking for whales. On 2 December 2026 the Tribunal found “sufficient evidence to speak of ecocide”, called for a moratorium on krill fishing and endorsed the Antarctica Declaration.',
            'href': 'https://www.rightsofnaturetribunal.org/antarctica-tribunal-2026/',
            'cta': 'Read about the hearing',
        },
        {
            'title': 'The Universal Declaration for the Rights of Mother Earth',
            'text': 'The declaration the Tribunal draws on, which the Antarctica Declaration now stands beside.',
            'href': 'https://www.garn.org/universal-declaration-for-the-rights-of-mother-earth/',
            'cta': 'Read the declaration',
        },
        {
            'title': 'Rights of Nature 101',
            'text': 'GARN’s training for anyone new to the Rights of Nature, the idea that rivers, forests and other Beings can hold rights in law.',
            'href': 'https://www.garn.org/ron-101/',
            'cta': 'Begin with RoN 101',
        },
        {
            'title': 'Conversations with Mother Nature',
            'text': 'GARN’s podcast, for listening while you are out and about, with recorded webinars on their YouTube channel too.',
            'href': 'https://www.garn.org/conversations-with-mother-nature/',
            'cta': 'Listen to the podcast',
        },
        {
            'title': 'Antarctica’s case, in the Groundwater',
            'text': 'RR’s thread on the hearing, and on two friends of IRB who were there: Alessandro Mazzi, a witness for whales, and Georgina Campbell, who helped produce the festival.',
            'href': 'Groundwater.dc.html#thread-antarctica-tribunal',
            'cta': 'Follow the thread',
        },
    ],
    'question': 'If the whales, or the river nearest you, could speak in a human court, what might they ask of us?',
}

# Earlier vessels, newest first: name, short, href, week, issue, issueHref.
PAST = [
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
