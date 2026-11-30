#!/usr/bin/env python3
"""Springs: time-sensitive offerings bubbling up in the River.

Each spring has a closing date ('closes', YYYY-MM-DD). Pages hide a spring
automatically once its closing date has passed, so nothing goes stale.
Add or edit springs here, then run:

    python3 tools/springs.py

It writes data/springs.json and refreshes the copy embedded in pages
between /*SPRINGS*/ and /*END SPRINGS*/ markers.

Fields: 'cost' is 'free', 'paid' or 'gift' (donation or pay-what-you-can),
with an optional 'costNote'. 'found' says how the spring reached the River;
springs gathered automatically carry 'noticed': True and appear as
"Noticed by the River". See docs/springs-ethos.md for what belongs here.
"""
import json, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
TRP = 'https://www.regenerat.es/trp/'
SPRINGS = [
    {'id': 'reith-2026-macfarlane', 'host': 'BBC Radio 4, with Robert Macfarlane', 'hostHref': 'https://www.bbc.com/audio/play/m0034lzb',
     'title': 'The Human Superiority Complex: the 2026 Reith Lectures', 'kind': 'Four radio lectures', 'fmt': 'online',
     'when': 'From 24 November 2026, one lecture a week', 'where': 'BBC Radio 4, the BBC World Service and online', 'lang': 'English',
     'text': 'Robert Macfarlane asks how the belief that humans sit atop a ladder of life took hold, and what changes when we see ourselves woven into a web instead. Four lectures: Earth, Air, Fire and Water.',
     'closes': '2027-01-31', 'href': 'https://www.bbc.com/audio/play/m0034lzb', 'cta': 'Listen to the first lecture', 'theme': 'land', 'cost': 'free', 'found': 'Shared by Joe'},
    {'id': 'trp-lisbon', 'host': 'Regenesis Institute for Regenerative Practice', 'hostHref': 'https://www.regenerat.es/',
     'title': 'The Regenerative Practitioner, Lisbon cohort', 'kind': 'Six-month cohort', 'fmt': 'hybrid',
     'when': 'January to June 2027', 'where': 'Online, with a three-day intensive at Gandum Village, near Lisbon', 'lang': 'English',
     'text': 'Learn regenerative development by working with a real project, alongside practitioners from many places and fields. Open to people anywhere, with a special welcome for Europe and Portugal. Co-taught by Nuno da Silva and Constança Belchior of Lucida. Sliding-scale discounts and scholarships are offered.',
     'closes': '2026-12-11', 'href': TRP, 'cta': 'Learn more and enrol', 'theme': 'land', 'cost': 'paid', 'costNote': 'Paid, with sliding scale and scholarships', 'found': 'Shared by Joe, from the Regenesis newsletter'},
    {'id': 'trp-quebec', 'host': 'Regenesis Institute for Regenerative Practice', 'hostHref': 'https://www.regenerat.es/',
     'title': 'Développement Régénératif en Pratique, Québec', 'kind': 'Six-month cohort, in French', 'fmt': 'hybrid',
     'when': 'January to June 2027', 'where': 'Online, with a three-day intensive at Centre de Vie, Petite Nation, Québec', 'lang': 'French',
     'text': 'The same journey in regenerative practice, offered in French for French-speaking practitioners worldwide, with a special welcome for the Franco-Canadian community.',
     'closes': '2026-12-18', 'href': TRP, 'cta': 'En savoir plus', 'theme': 'land', 'cost': 'paid', 'costNote': 'Paid, with sliding scale and scholarships', 'found': 'Shared by Joe, from the Regenesis newsletter'},
    {'id': 'trp-vancouver', 'host': 'Regenesis Institute for Regenerative Practice', 'hostHref': 'https://www.regenerat.es/',
     'title': 'The Regenerative Practitioner, Vancouver cohort', 'kind': 'Six-month cohort', 'fmt': 'hybrid',
     'when': 'February to July 2027', 'where': 'Online, with a three-day intensive in Vancouver, Canada', 'lang': 'English',
     'text': 'Open to practitioners anywhere, with a special welcome for people in British Columbia.',
     'closes': '2027-02-05', 'href': TRP, 'cta': 'Learn more and enrol', 'theme': 'land', 'cost': 'paid', 'costNote': 'Paid, with sliding scale and scholarships', 'found': 'Shared by Joe, from the Regenesis newsletter'},
    {'id': 'trp-americas', 'host': 'Regenesis Institute for Regenerative Practice', 'hostHref': 'https://www.regenerat.es/',
     'title': 'The Regenerative Practitioner, online for the Americas', 'kind': 'Six-month cohort', 'fmt': 'online',
     'when': 'March to August 2027', 'where': 'Online, including the closing intensive', 'lang': 'English',
     'text': 'The whole journey online, for practitioners based in the Americas.',
     'closes': '2027-02-19', 'href': TRP, 'cta': 'Learn more and enrol', 'theme': 'land', 'cost': 'paid', 'costNote': 'Paid, with sliding scale and scholarships', 'found': 'Shared by Joe, from the Regenesis newsletter'},
    {'id': 'biofi-deepdive-2026-12', 'host': 'The BioFi Project', 'hostHref': 'https://thebiofiproject.substack.com/',
     'title': 'BioFi Deep Dive: building farmer-owned regenerative supply systems', 'kind': 'Online conversation', 'fmt': 'online',
     'when': 'Monday 14 December 2026, 11:30am to 1pm Eastern (8:30 to 10am Pacific)', 'where': 'Online, on Zoom', 'lang': 'English',
     'text': 'The last BioFi Deep Dive of 2026, with Luke Smith, co-founder of Origins Co-op. Origins is building farmer-owned market infrastructure with around 500 smallholder farmers in southern Thailand who are turning rubber plantations into diverse agroforests. A rich look at how whole watersheds could move to regenerative farming together.',
     'closes': '2026-12-14', 'href': 'https://luma.com/cbwva99a', 'cta': 'Register for the Deep Dive', 'theme': 'money', 'cost': 'open', 'costNote': 'Register on their event page', 'found': 'Shared by Joe, from the BioFi Project newsletter'},
    {'id': 'essense-stewardship-2026-12', 'host': 'ESSENSE Business School', 'hostHref': 'https://essense.school/',
     'title': 'Sense the Shift: Business and Stewardship, with Darshita Gillies', 'kind': 'Online conversation', 'fmt': 'online',
     'when': 'Thursday 3 December 2026, 6:30pm GMT (10:30am Pacific), 75 to 90 minutes', 'where': 'Online, on Zoom', 'lang': 'English',
     'text': 'A live, dialogue-led conversation about what a business holds in trust, and how honestly it can account for its effects on people and the planet. Darshita Gillies founded Maanch, a B Corp building stewardship tools for investors. A gentle first step on the Canal toward relational business.',
     'closes': '2026-12-03', 'href': 'https://essense.school/business-and-stewardship-darshita-gillies', 'cta': 'Read more and register', 'theme': 'money', 'cost': 'gift', 'costNote': 'Join free, or give what you can', 'found': 'Shared by Joe, who met ESSENSE through Beena Sharma'},
    {'id': 'essense-imagination-2026-12', 'host': 'ESSENSE Business School', 'hostHref': 'https://essense.school/',
     'title': 'Sense the Shift: Business and Imagination, with Phoebe Tickell', 'kind': 'Online conversation', 'fmt': 'online',
     'when': 'Thursday 17 December 2026, 6:30pm GMT (10:30am Pacific), about 90 minutes', 'where': 'Online', 'lang': 'English',
     'text': 'How might business help shape the future rather than only react to it? A live conversation on growing the imagination to question inherited systems and design more regenerative, participatory organisations, with Phoebe Tickell, founder of Moral Imaginations.',
     'closes': '2026-12-17', 'href': 'https://essense.school/business-and-imagination-phoebe-tickell', 'cta': 'Read more and register', 'theme': 'money', 'cost': 'paid', 'costNote': '£35 for a one-talk pass, as listed on their page', 'found': 'Shared by Joe, who met ESSENSE through Beena Sharma'},
    {'id': 'xerces-invertebrates-2026-12', 'host': 'The Xerces Society for Invertebrate Conservation', 'hostHref': 'https://xerces.org/',
     'title': 'The Power of Invertebrates: Connecting People and Landscapes for a Better World', 'kind': 'Webinar', 'fmt': 'online',
     'when': 'Thursday 17 December 2026, 10am Pacific (6pm GMT)', 'where': 'Online, on Zoom, with captions; recorded for later', 'lang': 'English',
     'text': 'A year-end celebration with Scott Black, director of the Xerces Society, on how insects and other invertebrates connect species, people, landscapes, food and the health of the planet, and how caring for bees, butterflies, fireflies and freshwater mussels keeps food webs whole and brings communities together. A gentle way to meet the small Beings who hold so much together.',
     'closes': '2026-12-17', 'href': 'https://xerces.org/events/power-of-invertebrates-connecting-people-and-landscapes-for-better-world', 'cta': 'Learn more and register', 'theme': 'land', 'cost': 'free', 'found': 'Shared by Joe, a member of the Xerces Society community'},
    {'id': 'otherwise-grieving-together-2026-12', 'host': 'otherWise', 'hostHref': 'https://otherwise.one/',
     'title': 'Grieving Together, an otherWisdom Circle with Jungwon Kim', 'kind': 'Community circle', 'fmt': 'online',
     'when': 'Thursday 3 December 2026, 11am to 1pm Eastern (8am to 10am Pacific)', 'where': 'See their page for how to join', 'lang': 'English',
     'text': 'The second circle of otherWise’s Grief Cycle: a community dialogue on how grief lives between people, witnessing one another, mourning losses tied to a people or place, and making room for sorrow that does not resolve neatly. Grieving together as relationship, remembrance and care, rather than closure. Held by Jungwon Kim, a writer and cultural organiser who works with transgenerational grief and communal healing.',
     'closes': '2026-12-03', 'href': 'https://otherwise.one/grieving-together/', 'cta': 'Learn more', 'theme': 'grief', 'cost': 'free', 'costNote': 'Free, offered in the spirit of the gift', 'found': 'Shared by Joe'},
    {'id': 'kincentric-governance-2026-12', 'host': 'The Repatterning Collective and Kincentric Leadership', 'hostHref': 'https://www.kincentricleadership.org/events/co-creation-with-the-more-than-human',
     'title': 'Corporate Governance Beyond the Human', 'kind': 'Learning session', 'fmt': 'online',
     'when': 'Monday 14 December 2026, 8am Pacific (4pm GMT), one hour', 'where': 'Online', 'lang': 'English',
     'text': 'How do we bring a sense of kinship with the more-than-human world into the boardroom, where power is shared, decisions are made and value is distributed? A dialogue with Leena Al Olaimy, co-founder of Diversity on Board, in the 19th session of the Co-creation with the More-than-Human sandbox, hosted by Renilde Becqué and Justine Huxley.',
     'closes': '2026-12-14', 'href': 'https://repatterningcollective.substack.com/p/upcoming-learning-session-14-december', 'cta': 'Learn more and register', 'theme': 'work', 'cost': 'free', 'costNote': 'Free to join; the hosts welcome tips', 'found': 'Shared by Joe, from the sandbox newsletter'},
    {'id': '7gl-lodge-2026-12', 'host': '7th Generation Labs', 'hostHref': 'https://7thgenerationlabs.com',
     'title': 'The Learning Way Lodge: the story of Bright Spring', 'kind': 'Monthly listening circle', 'fmt': 'online',
     'when': 'Sunday 6 December 2026, 10am to noon Pacific (7 to 9pm CET)', 'where': 'Online', 'lang': 'English',
     'text': 'This month the Lodge listens to the story of Bright Spring, from The Walking People, the oral history Paula Underwood (Turtle Woman Singing) was keeper of. Each gathering begins with a meditation, reads the story together and explores what it offers for our times. Unrecorded, and open to all who come ready to listen.',
     'closes': '2026-12-06', 'href': 'https://www.7thgenerationlabs.com/resource_redirect/landing_pages/2152276446', 'cta': 'Register for this free gathering', 'theme': 'land', 'cost': 'free', 'costNote': 'Free and open to all', 'found': 'Shared by Joe, from the 7th Generation Labs newsletter'},
    {'id': 'pham-2027-tokyo', 'host': 'Planetary Health Alliance and the Planetary Health Japan Hub', 'hostHref': 'https://planetaryhealthalliance.org/',
     'title': 'Planetary Health Annual Meeting 2027', 'kind': 'Gathering', 'fmt': 'hybrid',
     'when': '7 to 11 June 2027', 'where': 'University of Tokyo, Japan, and online', 'lang': 'English',
     'text': 'A five-day gathering of researchers, educators, students, health workers, artists, Indigenous leaders and community groups from around the world, learning together about how the health of people and the living Earth are woven together, and seeking solutions. The first time the meeting comes to Japan, and open to join online.',
     'closes': '2027-06-07', 'href': 'https://planetaryhealthalliance.org/events/2027-planetary-health-annual-meeting/', 'cta': 'Learn more and register', 'theme': 'land', 'cost': 'paid', 'costNote': 'See their page for registration and fees', 'found': 'Shared by Joe, from the Planetary Health Alliance newsletter'},
    {'id': 'got-2027-myoho', 'host': 'Myoho Valley, Ananda Kalyani and Fractal', 'hostHref': 'https://myohovalley.org/',
     'title': 'Gathering of Tribes Portugal 2027, at Myoho Valley', 'kind': 'Seven-day gathering', 'fmt': 'person',
     'when': '10 to 16 May 2027, six nights and seven days', 'where': 'Myoho Valley, in the hills of Castelo Branco, central Portugal', 'lang': 'English',
     'text': 'A temporary village in nature for seven days, where communities come together in person to share, learn and celebrate. Each camp brings its own people and programme. The Institute of Relational Being, a partner of Myoho Valley, will host the Do Be Nature Camp, and what the valley’s living lab has been learning will flow into the gathering.',
     'closes': '2027-05-10', 'href': 'https://view.the-gathering.earth/gathering-of-tribes-portugal-2027/', 'cta': 'Meet the gathering and its camps', 'theme': 'land', 'cost': 'open', 'costNote': 'See their page for how to join', 'found': 'Shared by Joe, whose Institute of Relational Being hosts a camp there'},
    {'id': 'apc-2027-return-village', 'host': 'Permaculture Australia', 'hostHref': 'https://www.returntothevillage.com.au/',
     'title': 'Return to the Village: the Australasian Permaculture Convergence 2027', 'kind': 'Week-long gathering and festival', 'fmt': 'person',
     'when': '19 to 26 April 2027: the convergence from Monday 19, then the festival weekend from Friday 23', 'where': 'Woodfordia, in the Sunshine Coast Hinterland of Queensland, Australia', 'lang': 'English',
     'text': 'The longest-running gathering of the permaculture community in Australia and Aotearoa New Zealand, this time celebrating fifty years of permaculture and designing the next fifty together, with Ian Lillington among those leading it. The week begins with the convergence and ends with a permaculture festival weekend of practical skills, music, food and friendship, for practitioners, families, elders and young people alike, with a kids club during the convergence.',
     'closes': '2027-04-19', 'href': 'https://www.returntothevillage.com.au/tickets', 'cta': 'See tickets and passes', 'theme': 'land', 'cost': 'paid', 'costNote': 'From A$66 for a festival day to A$665.50 for the full week with camping, with early bird prices, youth rates, free entry for little ones and payment plans for the week pass', 'found': 'Shared by Joe, from the International Permaculture CoLab newsletter'},
]
if __name__ == '__main__':
    data = {'updated': __import__('datetime').date.today().isoformat(), 'springs': SPRINGS}
    (ROOT / 'data').mkdir(exist_ok=True)
    (ROOT / 'data' / 'springs.json').write_text(json.dumps(data, ensure_ascii=False, indent=1))
    emb = json.dumps(SPRINGS, ensure_ascii=False)
    for f in (ROOT / 'source').glob('*.dc.html'):
        t = f.read_text()
        n = re.sub(r'/\*SPRINGS\*/.*?/\*END SPRINGS\*/', lambda m: '/*SPRINGS*/' + emb + '/*END SPRINGS*/', t, flags=re.S)
        if n != t: f.write_text(n); print('embedded in', f.name)
    print(len(SPRINGS), 'springs')
