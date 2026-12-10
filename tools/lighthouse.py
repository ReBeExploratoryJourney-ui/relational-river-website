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
  3. Run:  python3 tools/lighthouse.py && python3 build.py

It writes data/lighthouse.json and refreshes the copy embedded in each page that holds
/*LIGHTHOUSE*/ ... /*END LIGHTHOUSE*/ (the River map and the vessel page).
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

VESSEL = {
    'week': '2026-12-08',
    'issue': 3,
    'issueHref': 'https://onrelationalbeing.substack.com/p/springs-from-the-relational-river-883',
    'name': 'More-Than-Human Life (MOTH) Program',
    'short': 'MOTH',
    'host': 'NYU School of Law',
    'logo': '/_blob/b7d7bbd3c8e1ed7f74c0b33fdf72d004',
    'logoAlt': 'MOTH, NYU Law',
    'href': 'https://mothrights.org',
    'lead': 'Based at NYU School of Law, MOTH is, in their own words, “dedicated to the advancement of rights and well-being for humans, nonhumans” and the wider living world, bringing law together with science, the arts and many other ways of knowing.',
    'highlights': [
        {
            'title': 'More than rights: the four Rs',
            'text': 'In the MOTH Dispatch, the Earth rights lawyer César Rodríguez-Garavito sets three more Rs beside rights: responsibility, reciprocity (“responsibility in movement”) and reparation.',
            'href': 'Riparian.dc.html#more-than-rights',
            'cta': 'Read the four Rs in the Riparian',
        },
        {
            'title': 'The MOTH Dispatch',
            'text': 'A monthly newsletter of more-than-human rights, stories and research from the MOTH team and their collaborators.',
            'href': 'https://mothrights.org',
            'cta': 'Sign up on MOTH’s site',
        },
        {
            'title': 'Underground Advocates, with SPUN',
            'text': 'MOTH works with SPUN, which maps the fungal networks underground, helping researchers carry fungal science into real protection.',
            'href': 'https://www.spun.earth/articles/launching-the-underground-advocates-program',
            'cta': 'About Underground Advocates',
        },
        {
            'title': 'Kawsak Sacha, the Living Forest',
            'text': 'MOTH collaborates with the Kichwa People of Sarayaku, whose declaration speaks of their territory as the Living Forest, a living and conscious Being.',
            'href': 'https://sarayaku.org/en/declaracion-kawsak-sacha-selva-viviente-ser-vivo-y-consiente-sujeto-de-derecho/',
            'cta': 'Read the Kawsak Sacha declaration',
        },
        {
            'title': 'Whales as persons',
            'text': 'He Whakaputanga Moana, the Declaration for the Ocean signed by Māori and Pacific leaders, recognises whales as persons, one of the responsibilities-first traditions MOTH credits.',
            'href': 'https://www.teaonews.co.nz/2024/03/28/maori-king-and-other-indigenous-pacific-leaders-sign-up-to-granting-whales-legal-personhood/',
            'cta': 'Read about He Whakaputanga Moana',
        },
    ],
    'question': 'What have you received today from the lives around you, and what might you give back?',
}

# Earlier vessels, newest first: name, short, href, week, issue, issueHref.
PAST = [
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
