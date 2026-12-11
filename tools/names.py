#!/usr/bin/env python3
"""Name links: people and organisations mentioned in RR's words, linked to their own work.

Gathers names and links from the wellsprings (tools/partners.py) and Groundwater threads
(tools/threads.py), adds the people and organisations listed in CURATED below, and writes
the list into js/name-links.js. On every page, the first mention of each name in running
text becomes a link that opens in a new tab.

    python3 tools/names.py

Add a name: put [ways the name appears, link] in CURATED. Prefer a person's or
organisation's own website; otherwise the work of theirs RR already points to.
Names RR explains as River words (Hylo, for example) are left out on purpose.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from partners import PARTNERS  # noqa: E402
from threads import THREADS  # noqa: E402

CURATED = [
    # People: Indigenous voices and the Swimming Hole and Canyon
    [['Kyle Powys Whyte'], 'https://papers.ssrn.com/abstract=3891125'],
    [['Tyson Yunkaporta'], 'https://www.textpublishing.com.au/books/sand-talk'],
    [['Sand Talk'], 'https://www.textpublishing.com.au/books/sand-talk'],
    [['Vanessa Machado de Oliveira'], 'https://decolonialfutures.net/hospicingmodernity/'],
    [['Hospicing Modernity'], 'https://decolonialfutures.net/hospicingmodernity/'],
    [['Bayo Akomolafe'], 'https://www.bayoakomolafe.net'],
    [['Robin Wall Kimmerer'], 'https://milkweed.org/book/braiding-sweetgrass'],
    [['Braiding Sweetgrass'], 'https://milkweed.org/book/braiding-sweetgrass'],
    [['Zoe Todd', 'Heather Davis'], 'https://acme-journal.org/index.php/acme/article/view/1539'],
    [['Donna Haraway'], 'https://www.dukeupress.edu/staying-with-the-trouble'],
    [['Anna Tsing'], 'https://edgeeffects.net/wp-content/uploads/2019/06/PlantationoceneReflections_Haraway_Tsing.pdf'],
    [['Jason W. Moore'], 'https://en.wikipedia.org/wiki/Jason_W._Moore'],
    [['Andreas Malm'], 'https://en.wikipedia.org/wiki/Andreas_Malm'],
    [['Edgar Morin'], 'https://en.wikipedia.org/wiki/Edgar_Morin'],
    [['Adam Tooze'], 'https://en.wikipedia.org/wiki/Adam_Tooze'],
    [['Thomas Homer-Dixon', 'Cascade Institute'], 'https://cascadeinstitute.org/polycrisis/'],
    [['Jonathan Rowson'], 'https://perspecteeva.substack.com/p/prefixing-the-world'],
    [['Perspectiva'], 'https://perspecteeva.substack.com/p/introducing-2039'],
    [['Daniel Schmachtenberger', 'Zak Stein', 'The Consilience Project', 'Consilience Project'], 'https://consilienceproject.org/'],
    [['Nate Hagens', 'The Great Simplification'], 'https://www.thegreatsimplification.com/'],
    [['Glenn A. Albrecht', 'Glenn Albrecht'], 'https://glennaalbrecht.com/'],
    [['Thomas Berry'], 'https://thomasberry.org/life-and-thought/about-thomas-berry/the-ecozoic-era/'],
    [['Joanna Macy', 'The Work That Reconnects', 'Work That Reconnects'], 'https://workthatreconnects.org/'],
    [['Active Hope'], 'https://activehope.training/'],
    [['Jeremy Lent'], 'https://www.jeremylent.com/'],
    [['Manda Scott'], 'https://mandascott.co.uk/'],
    [['Thrutopia Writing Masterclass'], 'https://thrutopia.life/the-thrutopia-masterclass/'],
    [['Rupert Read'], 'https://rupertsreads.substack.com/p/my-lunch-with-the-guardian'],
    [['Rachel Donald'], 'https://www.planetcritical.com/'],
    [['Jason Hickel'], 'https://www.planetcritical.com/degrowth-and-ecosocialism-jason-hickel/'],
    [['Phoebe Tickell'], 'https://essense.school/business-and-imagination-phoebe-tickell'],
    [['Darshita Gillies'], 'https://essense.school/business-and-stewardship-darshita-gillies'],
    [['ESSENSE Business School', 'ESSENSE'], 'https://essense.school/'],
    [['Indy Johar'], 'https://longnow.org/ideas/02026-johar/'],
    [['Alex Randall'], 'https://accidentalgods.life/reclaiming-progress-with-alex-randall-of-the-center-for-humane-technology/'],
    [['Center for Humane Technology'], 'https://www.humanetech.com/'],
    [['Stephan Harding'], 'https://en.wikipedia.org/wiki/Stephan_Harding'],
    [['David Abram'], 'https://wildethics.org'],
    [['James P. Carse'], 'https://www.simonandschuster.co.uk/books/Finite-and-Infinite-Games/James-Carse/9781476731711'],
    [['Lewis Hyde'], 'https://lewishyde.com'],
    [['Patrick Curry'], 'https://www.patrickcurry.co.uk'],
    [['Sharon Blackie'], 'https://www.sharonblackie.net'],
    [['Sophie Strand'], 'https://www.sophiestrand.com'],
    [['Martin Shaw'], 'https://martinshaw.substack.com'],
    [['Toko-pa', 'Toko-pa Turner'], 'https://toko-pa.com'],
    [['Pam Grossman'], 'https://www.pamgrossman.com'],
    [['Amanda Yates Garcia'], 'https://www.oracleoflosangeles.com/about'],
    [['Samantha Sweetwater'], 'https://www.samanthasweetwater.com/about'],
    [['Brian Bates'], 'https://penguinrandomhouse.ca/books/604501/the-way-of-wyrd-by-brian-bates'],
    [['Lynne Twist'], 'https://soulofmoney.org/'],
    [['Edgar Villanueva'], 'https://www.decolonizingwealth.com/about'],
    [['Stephen Pyne'], 'https://www.ucpress.edu/books/the-pyrocene/paper'],
    [['Leena Al Olaimy'], 'https://www.earthlawcenter.org/leena-al-olaimy'],
    # People close to IRB
    [['Joe Culhane'], 'https://joeculhane.iorb.earth'],
    [['Sonja Blignaut'], 'https://sonjablignaut.com/about/'],
    [['Care Motika'], 'https://www.caremotika.com/'],
    [['Fiona Hiscocks'], 'https://fionahiscocks.com/about'],
    [['Peter Senge'], 'https://livingfieldbook.substack.com/p/the-problem-with-problem-solving-8d6'],
    [['Emily Johnsson', 'Wish Tree'], 'https://wishtree.life/'],
    [['Eliane Cohen'], 'https://www.siendonaturaleza.com/about-us'],
    [['Ben Roberts'], 'https://medium.com/@ben_roberts/kudos-for-your-commitment-to-shifting-the-funding-paradigm-for-networks-brendon-and-fito-bec58dd3ea08'],
    [['David McCloskey', 'Cascadia Institute'], 'https://cascadia-institute.org/'],
    [['Patrick Mazza'], 'https://theraven.substack.com/'],
    [['Sam Lee'], 'https://samleesong.co.uk/'],
    [['Alana Hyde Bloom'], 'https://www.alanahydebloom.com/'],
    # Organisations and places with their own sites
    [['Institute of Relational Being'], 'https://instituteofrelationalbeing.org'],
    [['Singing with Nightingales'], 'https://www.singingwithnightingales.co.uk/'],
    [['Buckminster Fuller Institute'], 'https://www.bfi.org/programs/bfi-design-lab/the-biofi-project/'],
    [['Capital Institute'], 'https://capitalinstitute.org/regenerative-communities/'],
    [['Commonland'], 'https://www.commonland.com/'],
    [['Global Ecovillage Network'], 'https://ecovillage.org/'],
    [['Doughnut Economics Action Lab'], 'https://doughnuteconomics.org/'],
    [['Burrenbeo Trust'], 'https://burrenbeo.com/?p=69'],
    [['Burren Programme'], 'https://www.burrenprogramme.com/'],
    [['Irish Seed Savers Association', 'Irish Seed Savers'], 'https://irishseedsavers.ie/'],
    [['Cloughjordan Ecovillage'], 'https://www.thevillage.ie/'],
    [['TreePeople'], 'https://www.treepeople.org/home'],
    [['Theodore Payne Foundation'], 'https://theodorepayne.org/shop-for-plants-seeds-books-more/'],
    [['Neighborhood Council Sustainability Alliance'], 'https://www.ncsa.la/'],
    [['Friends of the Los Angeles River', 'FoLAR'], 'https://folar.org/'],
    [['Tongva Taraxat Paxaavxa Conservancy'], 'https://www.tongva.land/'],
    [['Center for Biological Diversity'], 'https://www.biologicaldiversity.org/'],
    [['Resource Generation'], 'https://resourcegeneration.org/'],
    [['Murmurations'], 'https://murmurations.network/'],
    [['The Open Co-op'], 'https://open.coop/'],
    [['Bioregional Weaving Labs Collective', 'Bioregional Weaving Labs'], 'https://bioregionalweavinglabs.org/'],
    [['Ecosystem Restoration Camps'], 'https://ecosystemrestorationcamps.org/the-evolution-of-the-camps-movement/'],
    [['Global Regeneration CoLab'], 'https://sites.google.com/grc.earth/grc-home/home'],
    [['MOTH Program'], 'https://mothlife.org'],
    [['Gathering of Tribes Portugal'], 'https://view.the-gathering.earth/gathering-of-tribes-portugal-2027/'],
    [['Thrutopia'], 'https://thrutopia.life/'],
    [['SPUN'], 'https://www.spun.earth/'],
    [['Seed Library of Los Angeles'], 'https://ecologycenter.org/directory/directory-entries/seed-library-of-los-angeles-slola/'],
    [['Kichwa People of Sarayaku', 'Kawsak Sacha'], 'https://sarayaku.org/en/declaracion-kawsak-sacha-selva-viviente-ser-vivo-y-consiente-sujeto-de-derecho/'],
    [['Te Awa Tupua'], 'https://www.legislation.govt.nz/act/public/2017/0007/latest/whole.html'],
    [['Te Urewera'], 'https://ngaituhoe.iwi.nz/te-urewera'],
    [['Max Planck Institute of Geoanthropology'], 'https://www.mpg.de/27010011/science-or-strategy-researchers-call-for-transparency-over-the-anthropocene-rejection'],
    [['Earth Law Center'], 'https://www.earthlawcenter.org/leena-al-olaimy'],
    [['Faith in Nature'], 'https://www.faithinnature.co.uk/blogs/notes-on-nature/who-speaks-for-nature-introducing-our-new-nature-guardian-and-why-we-can-all-be-lichen'],
]

# River words keep their own tap-to-explain underline, so they are never turned into name links
SKIP_NAMES = {'Hylo', 'Deep Time Walk', 'Planet', 'Hylo: the Commons', 'IRB on Dandelion'}


def forms_of(name):
    """The ways a wellspring's name is likely to appear in running text."""
    out = set()
    base = name.strip()
    out.add(base)
    m = re.match(r'^(.*?)\s*\(([^)]+)\)\s*$', base)  # "Partners for a New Economy (P4NE)"
    if m:
        out.add(m.group(1).strip())
        if len(m.group(2)) >= 4:
            out.add(m.group(2).strip())
    if ':' in base:  # "CoFundEco: Co-creating Funding Ecosystems for Regeneration"
        out.add(base.split(':')[0].strip())
    if base.startswith('The '):
        out.add(base[4:])
    # Raven is RR's guide and a River word, so names built around it are left out
    return {f for f in out if len(f) >= 5 and f not in SKIP_NAMES and 'Raven' not in f}


def gather():
    links = {}
    for forms, href in CURATED:
        for f in forms:
            links[f] = href
    for p in PARTNERS:
        if p.get('href'):
            for f in forms_of(p['name']):
                links.setdefault(f, p['href'])
    for th in THREADS:
        for o in th.get('orgs', []):
            if len(o) > 1 and o[1] and o[1].startswith('http'):
                for f in forms_of(o[0]):
                    links.setdefault(f, o[1])
    return dict(sorted(links.items()))


def main():
    links = gather()
    js = ROOT / 'js' / 'name-links.js'
    text = js.read_text()
    block = '/*NAMES*/' + json.dumps(links, ensure_ascii=False) + '/*END NAMES*/'
    text = re.sub(r'/\*NAMES\*/.*?/\*END NAMES\*/', lambda _: block, text, flags=re.S)
    js.write_text(text)
    print('name links:', len(links))


if __name__ == '__main__':
    main()
