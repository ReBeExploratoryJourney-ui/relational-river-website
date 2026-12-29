#!/usr/bin/env python3
"""Threads of emergence between organizations and projects, for Groundwater.

Each thread is built only from public information and links to its sources.
  kind 'documented': a connection the organizations themselves, or reliable
                     reporting, describe.
  kind 'noticed':    a resonance RR notices from public listings (same
                     watershed, same work). It does not claim the organizations
                     know each other.
Each thread also lists regions (la, clare, world) for Local currents and
themes (land, bio, grief, money, see) for the Ocean filter.
People are never threaded here: connections between people stay consent-based.

Run this to refresh data/threads.json and the copy embedded in each page
that shows threads (Groundwater, Local currents, Ocean) (used by the mockup, and as a fallback when the JSON can't be loaded):

    python3 tools/threads.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AS_OF = 'December 2026'

THREADS = [
    {
        'id': 'listening-circles',
        'regions': ['world'], 'themes': ['see', 'grief'],
        'kind': 'noticed',
        'title': 'Circles that begin by listening',
        'waters': ['lakes', 'eddies', 'ocean'],
        'text': 'Three online circles keep a rhythm of slow, shared listening. 7th Generation Labs gathers each month in the Learning Way Lodge to read one story from The Walking People together. otherWise holds otherWisdom Circles in cycles that follow the new Moon. The Work That Reconnects offers gatherings, rooted in the work of Joanna Macy, that open with gratitude.',
        'how': 'Noticed by RR: all three are online circles with a steady rhythm, listed in RR’s lakes. This noticing does not claim the three know one another.',
        'orgs': [
            ['7th Generation Labs', 'https://7thgenerationlabs.com', 'Oak Harbor, Washington, and online'],
            ['otherWise', 'https://otherwise.one/project/otherwisdom-circles/', 'Online'],
            ['The Work That Reconnects', 'https://workthatreconnects.org/', 'Online and worldwide'],
        ],
        'sources': [
            ['7th Generation Labs', 'https://7thgenerationlabs.com'],
            ['otherWise: otherWisdom Circles', 'https://otherwise.one/project/otherwisdom-circles/'],
            ['The Work That Reconnects', 'https://workthatreconnects.org/'],
        ],
    },
    {
        'id': 'seed-keepers',
        'regions': ['la', 'clare'], 'themes': ['land'],
        'kind': 'noticed',
        'title': 'Seed keepers on two shores',
        'waters': ['streams', 'local', 'ocean'],
        'text': 'Three organizations keep living seed in circulation. Irish Seed Savers, near Lough Derg in East Clare, holds Ireland’s heritage seeds, grains and apple trees. In the Los Angeles basin, the Seed Library of Los Angeles helps residents grow and save open-pollinated seed, and the Theodore Payne Foundation offers seed from more than 200 California native species.',
        'how': 'Noticed by RR: each lists seed saving as its core work in its public profile. Irish Seed Savers is in East Clare; the two in Los Angeles share one basin.',
        'orgs': [
            ['Irish Seed Savers', 'https://irishseedsavers.ie/', 'Scarriff, County Clare'],
            ['Seed Library of Los Angeles', 'https://ecologycenter.org/directory/directory-entries/seed-library-of-los-angeles-slola/', 'Los Angeles basin'],
            ['Theodore Payne Foundation', 'https://theodorepayne.org/shop-for-plants-seeds-books-more/', 'Sun Valley, Los Angeles'],
        ],
        'sources': [
            ['Irish Seed Savers', 'https://irishseedsavers.ie/'],
            ['The Clare Echo on 30 years of Irish Seed Savers', 'https://clareecho.ie/green-clare-scariff-based-irish-seed-savers-association-celebrate-30th-anniversary'],
            ['Ecology Center directory: SLOLA', 'https://ecologycenter.org/directory/directory-entries/seed-library-of-los-angeles-slola/'],
            ['Theodore Payne Foundation seeds', 'https://theodorepayne.org/shop-for-plants-seeds-books-more/'],
        ],
    },
    {
        'id': 'la-neighborhoods-climate',
        'regions': ['la'], 'themes': ['land'],
        'kind': 'documented',
        'title': 'Neighborhoods tending LA’s climate future',
        'waters': ['local', 'channels', 'estuary'],
        'text': 'The Neighborhood Council Sustainability Alliance brings together neighborhood councils and people from across Los Angeles to advance sustainability and resilience through advocacy, shared practice and community action. It began in 2015 with a first gathering at TreePeople’s center in Coldwater Canyon Park, organized Cool Blocks LA to connect neighbors, and meets on Zoom on the second Sunday of each month. Its workshops and conversations reach into energy, trees, water and heat, including inviting people into the City’s plan for meeting extreme heat, led by the Climate Emergency Mobilization Office.',
        'how': 'The first gathering at TreePeople is documented by TreePeople and by the Alliance; the monthly meetings and Cool Blocks LA by the City’s Department of Neighborhood Empowerment; its current workshops by its own newsletter.',
        'orgs': [
            ['Neighborhood Council Sustainability Alliance', 'https://www.ncsa.la/', 'Across Los Angeles'],
            ['TreePeople', 'https://www.treepeople.org/home', 'Coldwater Canyon, Santa Monica Mountains'],
            ['Climate Emergency Mobilization Office', 'https://dpw.lacity.org/commissioners-boardroom/climate-emergency-mobilization-office', 'City of Los Angeles'],
        ],
        'sources': [
            ['TreePeople: the Alliance takes its first steps at TreePeople Center (2015)', 'https://treepeople.org/2015/02/26/la-neighborhood-council-sustainability-alliance-takes-steps-treepeople-center/'],
            ['EmpowerLA: alliances and coalitions', 'https://neighborhoodempowerment.lacity.gov/?p=16895'],
            ['EmpowerLA: 25 years of Neighborhood Councils, on Cool Blocks LA', 'https://neighborhoodempowerment.lacity.gov/?p=66130'],
        ],
    },
    {
        'id': 'la-watershed',
        'regions': ['la'], 'themes': ['land'],
        'kind': 'noticed',
        'title': 'Carers of the Los Angeles watershed',
        'waters': ['local', 'channels'],
        'text': 'TreePeople is based in Coldwater Canyon Park on Mulholland Drive in the Santa Monica Mountains, a short way along the ridge from Laurel Canyon, and serves as Watershed Coordinator for the Santa Clara River Watershed. Friends of the Los Angeles River has led the Great LA River CleanUp for over 35 years, with the Los Angeles Conservation Corps and the Conservation Corps of Long Beach among its partners.',
        'how': 'Noticed by RR: both organizations publicly describe their work as caring for water across the LA basin. The FoLAR and Conservation Corps partnership is documented.',
        'orgs': [
            ['TreePeople', 'https://www.treepeople.org/home', 'Coldwater Canyon, Santa Monica Mountains'],
            ['Friends of the Los Angeles River', 'https://folar.org/', 'Along the LA River'],
        ],
        'sources': [
            ['TreePeople: Coldwater Canyon Park', 'https://treepeople.org/?p=6682'],
            ['TreePeople’s work with water', 'https://treepeople.org/?p=20264'],
            ['PBS SoCal: It takes a village to clean the L.A. River', 'https://pbssocal.org/shows/earth-focus/it-takes-a-village-to-clean-the-l-a-river'],
            ['NBC Los Angeles: 36th Great LA River Cleanup', 'https://www.nbclosangeles.com/the-scene/help-la-river-shimmer-and-thrive-by-volunteering-at-a-decades-old-cleanup/3950010/'],
        ],
    },
    {
        'id': 'land-return',
        'regions': ['la'], 'themes': ['land'],
        'kind': 'documented',
        'title': 'Land returning to the Tongva',
        'waters': ['channels', 'confluences', 'local'],
        'text': 'In 2022 the Tongva Taraxat Paxaavxa Conservancy, a Tongva-led nonprofit, received a one-acre site in Altadena, Huhuunga: the first land returned to the Tongva in Los Angeles County in nearly two centuries. Resource Generation Los Angeles and the Native American Land Conservancy supported the effort.',
        'how': 'Documented in the Conservancy’s own public statements and in reporting. Shared here as public history, with the Conservancy’s own site as the first source. RR follows their lead on anything more.',
        'orgs': [
            ['Tongva Taraxat Paxaavxa Conservancy', 'https://www.tongva.land/purpose', 'Tovaangar (greater Los Angeles)'],
            ['Resource Generation', 'https://resourcegeneration.org/', 'United States'],
        ],
        'sources': [
            ['Tongva Taraxat Paxaavxa Conservancy: purpose and vision', 'https://www.tongva.land/purpose'],
            ['First Nations Development Institute: returning the people’s land', 'https://www.firstnations.org/stories/returning-the-peoples-land-to-the-tongva-community/'],
            ['LAist: why a property worth millions was returned to the Tongva', 'https://laist.com/news/la-history/why-a-property-worth-millions-was-returned-to-tongva-tribe'],
        ],
    },
    {
        'id': 'irish-environmental-network',
        'regions': ['clare'], 'themes': ['land', 'bio'],
        'kind': 'documented',
        'title': 'One network beneath Clare and Tipperary',
        'waters': ['local', 'confluences'],
        'text': 'Irish Seed Savers in Scarriff is a member of the Irish Environmental Network. Across Lough Derg, Cloughjordan Ecovillage in County Tipperary, Ireland’s first ecovillage, receives annual funding through that same network for its education and advocacy work.',
        'how': 'Documented in public records of each organization. RR noticed they share a network and a lake: Lough Derg lies between them.',
        'orgs': [
            ['Irish Seed Savers', 'https://irishseedsavers.ie/', 'Scarriff, County Clare'],
            ['Cloughjordan Ecovillage', 'https://www.thevillage.ie/', 'Cloughjordan, County Tipperary'],
        ],
        'sources': [
            ['Wikipedia: Irish Seed Savers Association', 'https://en.wikipedia.org/wiki/Irish_Seed_Savers_Association'],
            ['The Wheel: Cloughjordan Ecovillage case study', 'https://www.wheel.ie/sites/default/files/media/file-uploads/2023-07/A3%20EMERGE%20case%20studies%20-%20Cloughjordan%20Ecovillage.pdf'],
        ],
    },
    {
        'id': 'ecovillages',
        'regions': ['clare', 'world'], 'themes': ['bio'],
        'kind': 'documented',
        'title': 'A local ecovillage in a global web',
        'waters': ['ocean', 'lakes'],
        'text': 'Cloughjordan Ecovillage is part of the Global Ecovillage Network, which links ecovillages and intentional communities around the world. Cloughjordan is home to Ireland’s first member-owned community supported agriculture farm.',
        'how': 'Documented by the ecovillage, the Global Ecovillage Network and reporting.',
        'orgs': [
            ['Cloughjordan Ecovillage', 'https://www.thevillage.ie/', 'County Tipperary'],
            ['Global Ecovillage Network', 'https://ecovillage.org/', 'Worldwide'],
        ],
        'sources': [
            ['The Irish Times: inside Ireland’s only ecovillage', 'https://www.irishtimes.com/news/environment/cloughjordan-inside-ireland-s-only-ecovillage-1.2462135'],
            ['GEN: Cloughjordan models sustainability', 'https://ecovillage.org/resources-library/article/cloughjordan-models-sustainability/'],
            ['Foundation for Intentional Community: Cloughjordan', 'https://www.ic.org/?p=108911'],
        ],
    },
    {
        'id': 'burren',
        'regions': ['clare'], 'themes': ['land'],
        'kind': 'noticed',
        'title': 'Farming with nature in the west of Clare',
        'waters': ['estuary', 'local'],
        'text': 'The Burren Programme is a locally-led scheme in which farmers are paid for the health of the habitats they tend, and an independent evaluation found it strengthened ties among Burren farmers. Nearby in Ennistymon, Hometree restores native woodland and temperate rainforest in the west of Ireland.',
        'how': 'Noticed by RR: two west-of-Ireland efforts, both bringing farming and nature restoration together, in neighboring parts of County Clare.',
        'orgs': [
            ['Burren Programme', 'https://www.burrenprogramme.com/', 'The Burren, County Clare'],
            ['Hometree', 'https://www.hometree.ie/', 'Ennistymon, County Clare'],
        ],
        'sources': [
            ['gov.ie: Burren Programme payments and evaluation', 'https://www.gov.ie/en/press-release/2383e-minister-hackett-announces-the-commencement-of-2020-farmer-payments-under-the-burren-programme'],
            ['EU CAP Network: evaluation of the Burren Programme', 'https://eu-cap-network.ec.europa.eu/sites/default/files/publication/2023-05/evaluation-of-the-burren-programme.pdf'],
            ['Hometree', 'https://www.hometree.ie/'],
        ],
    },
    {
        'id': 'learning-places',
        'regions': ['clare', 'world'], 'themes': ['bio', 'land'],
        'kind': 'noticed',
        'title': 'Places that teach by doing',
        'waters': ['tributaries', 'estuary', 'ocean'],
        'text': 'Some places share what they learn openly. Cloughjordan Ecovillage shares its learning about low-carbon living through educational activities. The Burren Programme’s results are published in a public evaluation, so other regions can learn from it. In the Peruvian Amazon, Siendo Naturaleza offers short courses in regenerative agriculture, systems thinking and deep ecology to local and global learners.',
        'how': 'Noticed by RR: each opens what it has learned for others to use.',
        'orgs': [
            ['Cloughjordan Ecovillage', 'https://www.thevillage.ie/', 'County Tipperary'],
            ['Burren Programme', 'https://www.burrenprogramme.com/', 'County Clare'],
            ['Siendo Naturaleza', 'https://www.siendonaturaleza.com/', 'Peruvian Amazon'],
        ],
        'sources': [
            ['Siendo Naturaleza: programs for global learners', 'https://www.siendonaturaleza.com/our-programs-global'],
            ['Transnational Institute: the future is now at Cloughjordan', 'https://www.tni.org/en/article/the-future-is-now-at-irelands-cloughjordan-ecovillage'],
            ['EU CAP Network: evaluation of the Burren Programme', 'https://eu-cap-network.ec.europa.eu/sites/default/files/publication/2023-05/evaluation-of-the-burren-programme.pdf'],
        ],
    },
    {
        'id': 'murmurations',
        'regions': ['world'], 'themes': ['bio'],
        'kind': 'documented',
        'title': 'Maps that talk to each other',
        'waters': ['source', 'confluences', 'ocean'],
        'text': 'Murmurations is an open protocol that lets organizations publish their own profiles, which an index then gathers without owning them. Transition Towns and the EcoRestoration Alliance have worked on feeding their maps into it, and the CoBot search tool built on it now reaches over 80,000 organizations.',
        'how': 'Documented by the Murmurations and Open Co-op communities. Open data like this is where RR’s automatic threads will come from.',
        'orgs': [
            ['Murmurations', 'https://murmurations.network/', 'Open protocol'],
            ['The Open Co-op', 'https://open.coop/', 'Worldwide'],
        ],
        'sources': [
            ['CoBot: about', 'https://murm-search.vercel.app/about.html'],
            ['Loomio: Murmurations update', 'https://loomio.com/d/q1ifbNLP/murmurations-ontology-agnostic-decentralised-mapping'],
            ['The Open Co-op: introducing CoBot', 'https://open.coop/?p=5277'],
        ],
    },
    {
        'id': 'hylo-farms',
        'regions': ['world'], 'themes': ['land'],
        'kind': 'documented',
        'title': 'Farms finding each other on Hylo',
        'waters': ['confluences', 'waterfall'],
        'text': 'Hylo created a Farm group type through an API integration with OpenTEAM, so farms and ranches can share profiles, products and their location on Hylo’s map. Hylo Projects also carry places and times, so work in progress appears on the map too.',
        'how': 'Documented in Hylo’s own release notes.',
        'orgs': [
            ['Hylo', 'https://hylo.com', 'Worldwide'],
            ['OpenTEAM', 'https://openteam.community/', 'Worldwide'],
        ],
        'sources': [
            ['Terran Collective: community infrastructure for regenerative agriculture', 'https://medium.com/terran-collective/community-infrastructure-for-regenerative-agriculture-to-overgrow-the-system-hylo-product-update-c91286990a36'],
            ['Hylo 3.0.0 release notes', 'https://medium.com/terran-collective/holonic-architecture-hylo-3-0-0-release-notes-d109bdae22d8'],
        ],
    },
    {
        'id': 'open-gatherings',
        'regions': ['world', 'la'], 'themes': ['bio'],
        'kind': 'noticed',
        'title': 'Gatherings anyone can find',
        'waters': ['lakes', 'waterfall', 'ocean'],
        'text': 'Hylo’s public map and public events show gatherings from groups anywhere that choose to be open. Dandelion lists events from community-led organizers, the Institute of Relational Being among them. The Global Regeneration CoLab keeps an open community calendar of regenerative gatherings.',
        'how': 'Noticed by RR: two open places where gatherings are published. Only events their hosts mark as public appear.',
        'orgs': [
            ['Hylo: the Commons', 'https://hylozoic.gitbook.io/hylo/hylo-user-manual/the-commons', 'Worldwide'],
            ['IRB on Dandelion', 'https://dandelion.events/o/relational-being-rebe', 'Los Angeles'],
            ['Global Regeneration CoLab', 'https://sites.google.com/grc.earth/grc-home/home', 'Worldwide'],
        ],
        'sources': [
            ['Hylo user manual: the Commons', 'https://hylozoic.gitbook.io/hylo/hylo-user-manual/the-commons'],
            ['Institute of Relational Being on Dandelion', 'https://dandelion.events/o/relational-being-rebe'],
        ],
    },
    {
        'id': 'bioregional-weavers',
        'regions': ['world'], 'themes': ['bio'],
        'kind': 'documented',
        'title': 'Bioregional weavers, near and far',
        'waters': ['ocean', 'confluences', 'local'],
        'text': 'The Global Regeneration CoLab offers peer-to-peer support to changemakers working on regenerative projects, and was started to meet the challenges of bioregional regeneration together. In Europe, the Bioregional Weaving Labs Collective, led by Ashoka and Commonland, has weaving labs in eight countries. One of these is in south-east Ireland, around County Waterford, and is now its own organization. The Collective has also mapped more than 150 bioregional initiatives so people can find others working in their region.',
        'how': 'Documented on each network’s own pages. RR noticed they share one practice, weaving a region’s people and projects together, and that their calendars and maps are open to all.',
        'orgs': [
            ['Global Regeneration CoLab', 'https://sites.google.com/grc.earth/grc-home/home', 'Worldwide'],
            ['Bioregional Weaving Labs Collective', 'https://bioregionalweavinglabs.substack.com/p/bioregional-weaving-guide', 'Europe'],
            ['Bioregional Weaving Lab South East Ireland', 'https://bioregion.ie/', 'County Waterford'],
        ],
        'sources': [
            ['Global Regeneration CoLab', 'https://sites.google.com/grc.earth/grc-home/home'],
            ['Daniel Wahl: Accelerating bioregional regeneration and the GRC', 'https://medium.com/activate-the-future/accelerating-bioregional-regeneration-e94347f785ea'],
            ['GIY: about the Bioregional Weaving Labs Collective', 'https://giy.ie/?p=4250'],
            ['GIY: Bioregional Weaving Lab South East Ireland', 'https://giy.ie/programmes/bioregional-weaving-lab'],
            ['The Bioregional Weaving Guide', 'https://bioregionalweavinglabs.substack.com/p/bioregional-weaving-guide'],
        ],
    },
    {
        'id': 'life-as-lab',
        'kind': 'documented',
        'title': 'Philosophy and emergence, at play together',
        'waters': ['tributaries', 'eddies', 'lakes', 'ocean'],
        'regions': ['world'], 'themes': ['see'],
        'text': 'The Institute for Practical ekoPhilosophy, founded by Dr Jessica Böhme, treats philosophy as a practical response to the crises of our time. Its Life as Lab Playground is hosted with The Emergence Network, founded by Báyò Akómoláfé, a planetary network of care and inquiry known for postactivism and making sanctuary.',
        'how': 'Documented on both organizations’ websites, where the playground appears.',
        'orgs': [
            ['Institute for Practical ekoPhilosophy', 'https://www.institute-pep.com/', 'Europe and online'],
            ['The Emergence Network', 'https://emergencenetwork.org/', 'Worldwide'],
        ],
        'sources': [
            ['Institute for Practical ekoPhilosophy', 'https://www.institute-pep.com/'],
            ['Institute for Practical ekoPhilosophy: team', 'https://www.institute-pep.com/team-1'],
            ['The Emergence Network: the playgrounds', 'https://emergencenetwork.org/theplaygrounds/'],
        ],
    },
    {
        'id': 'horizon-weavers',
        'kind': 'noticed',
        'title': 'Weavers of the third horizon',
        'waters': ['confluences', 'ocean', 'waterfall'],
        'regions': ['world'], 'themes': ['see', 'bio'],
        'text': 'Third Horizon Earth, based in Geneva, is a nonpartisan knowledge and practice platform that connects innovators and regenerative pioneers to accelerate regenerative development. H3Uni offers co-creative learning for the third horizon, growing from the Three Horizons practice developed with the International Futures Forum.',
        'how': 'Noticed by RR: both work with the Three Horizons idea of a different future already present in pockets today.',
        'orgs': [
            ['Third Horizon Earth', 'https://thirdhorizon.earth/', 'Geneva, Switzerland'],
            ['H3Uni', 'https://www.h3uni.org', 'Online'],
        ],
        'sources': [
            ['Third Horizon Earth on Dandelion', 'https://dandelion.events/o/thirdhorizonearth'],
            ['H3Uni: about', 'https://www.h3uni.org/about'],
            ['Three horizons: a pathways practice for transformation (Ecology and Society, 2016)', 'https://discovery.dundee.ac.uk/ws/files/9835190/ES_2016_8388.pdf'],
        ],
    },
    {
        'id': 'siendo-irb',
        'kind': 'documented',
        'title': 'Being nature, being in relationship',
        'waters': ['ocean', 'lakes', 'tributaries'],
        'regions': ['world'], 'themes': ['land', 'see'],
        'text': 'Siendo Naturaleza, a learning center in the Peruvian Amazon founded by Eliane Cohen, an alumna of Schumacher College, and the Institute of Relational Being have collaborated many times over recent years. Both invite people into relationship with the living world they belong to.',
        'how': 'Documented by the Institute of Relational Being, a collaborator in this work.',
        'orgs': [
            ['Siendo Naturaleza', 'https://www.siendonaturaleza.com/', 'Peruvian Amazon'],
            ['Institute of Relational Being', 'https://instituteofrelationalbeing.org', 'Laurel Canyon, Los Angeles, and County Clare'],
        ],
        'sources': [
            ['Siendo Naturaleza: about us', 'https://www.siendonaturaleza.com/about-us'],
            ['Institute of Relational Being', 'https://instituteofrelationalbeing.org'],
        ],
    },
    {
        'id': 'after-fire',
        'regions': ['la'], 'themes': ['land', 'grief'],
        'kind': 'noticed',
        'title': 'Tending land after fire',
        'waters': ['eddies', 'local'],
        'text': 'When the Eaton fire burned Huhuunga in January 2025, Tongva leaders said traditional land-tending practices had lessened the damage. TreePeople keeps a Wildfire Resilience Fund for Los Angeles’ hills and neighborhoods.',
        'how': 'Noticed by RR: two responses to fire in the same mountains, shared gently, from public reporting and the organizations’ own pages.',
        'orgs': [
            ['Tongva Taraxat Paxaavxa Conservancy', 'https://www.tongva.land/purpose', 'Altadena'],
            ['TreePeople', 'https://www.treepeople.org/home', 'Santa Monica Mountains'],
        ],
        'sources': [
            ['Wikipedia: Tongva Taraxat Paxaavxa Conservancy (citing the Los Angeles Times, January 2025)', 'https://en.wikipedia.org/wiki/Tongva_Taraxat_Paxaavxa_Conservancy'],
            ['TreePeople', 'https://www.treepeople.org/home'],
        ],
    },
    {
        'id': 'mountain-watersheds',
        'kind': 'noticed',
        'title': 'Two carers of the Santa Monica Mountains',
        'waters': ['local', 'channels'],
        'regions': ['la'], 'themes': ['land'],
        'text': 'Since 1961 the Resource Conservation District of the Santa Monica Mountains has run programs caring for watersheds, restoration, research and education across the range, from Point Mugu to Topanga. TreePeople tends the eastern end of the same mountains from Coldwater Canyon Park.',
        'how': 'Noticed by RR: two organizations caring for the creeks and slopes of one mountain range, Laurel Canyon’s own.',
        'orgs': [
            ['Resource Conservation District of the Santa Monica Mountains', 'https://rcdsmm.org/who-we-are/', 'Santa Monica Mountains'],
            ['TreePeople', 'https://www.treepeople.org/home', 'Coldwater Canyon'],
        ],
        'sources': [
            ['RCDSMM: who we are', 'https://rcdsmm.org/who-we-are/'],
            ['RCDSMM: about the district', 'https://rcdsmm.org/who-we-are/about-the-rcdsmm/'],
            ['TreePeople: Coldwater Canyon Park', 'https://treepeople.org/?p=6682'],
        ],
    },
    {
        'id': 'burren-learning-landscape',
        'kind': 'noticed',
        'title': 'The Burren as a learning landscape',
        'waters': ['local', 'tributaries'],
        'regions': ['clare'], 'themes': ['land', 'bio'],
        'text': 'Burrenbeo Trust, a landscape charity founded in 2008 and based in Kinvara, works to connect people to their places and their part in caring for them. It promotes the Burren as a learning landscape whose models others can use. Its neighbor the Burren Programme pays farmers for the health of the habitats they tend.',
        'how': 'Noticed by RR: two Burren organizations, one teaching people to care for the landscape and one rewarding farmers who do.',
        'orgs': [
            ['Burrenbeo Trust', 'https://burrenbeo.com/?p=69', 'Kinvara, the Burren'],
            ['Burren Programme', 'https://www.burrenprogramme.com/', 'The Burren, County Clare'],
        ],
        'sources': [
            ['Burrenbeo Trust: about', 'https://burrenbeo.com/?p=69'],
            ['Burrenbeo Trust: learning landscape', 'https://burrenbeo.com/?p=73'],
            ['gov.ie: Burren Programme', 'https://www.gov.ie/en/press-release/2383e-minister-hackett-announces-the-commencement-of-2020-farmer-payments-under-the-burren-programme'],
        ],
    },
    {
        'id': 'restoration-communities',
        'kind': 'noticed',
        'title': 'Restoring land, many communities at a time',
        'waters': ['ocean', 'channels'],
        'regions': ['world'], 'themes': ['land', 'bio'],
        'text': 'Ecosystem Restoration Communities, called Ecosystem Restoration Camps until 2023, grew from an idea of the ecologist and filmmaker John D. Liu in 2016. Local people and volunteers restore degraded land together, and the network now offers courses and a global knowledge exchange. Liu is also an Ecosystem Ambassador for Commonland, which co-leads the Bioregional Weaving Labs Collective.',
        'how': 'Noticed by RR: Commonland appears in the public story of both networks.',
        'orgs': [
            ['Ecosystem Restoration Communities', 'https://ecosystemrestorationcamps.org/the-evolution-of-the-camps-movement/', 'Worldwide'],
            ['Commonland', 'https://www.commonland.com/', 'Worldwide'],
        ],
        'sources': [
            ['ERC: the evolution of the camps movement', 'https://ecosystemrestorationcamps.org/the-evolution-of-the-camps-movement/'],
            ['GlobalGiving: Ecosystem Restoration Communities report, May 2023', 'https://cl.globalgiving.org/projects/empower-local-communities-to-restore-their-ecosystems/reports/?pageNo=3'],
            ['MIT Solve: Ecosystem Restoration Camps', 'https://solve.mit.edu/solutions/29920'],
            ['GIY: about the Bioregional Weaving Labs Collective', 'https://giy.ie/?p=4250'],
        ],
    },
    {
        'id': 'grief-to-action',
        'kind': 'documented',
        'title': 'From grief for the world, to action',
        'waters': ['eddies', 'ocean'],
        'regions': ['world'], 'themes': ['grief'],
        'text': 'Good Grief Network, a US nonprofit, brings people together to work through collective grief and eco-distress, in 10-week peer groups led by people it has trained. Its founder, LaUra Schmidt, has spoken of the Work That Reconnects, developed by Joanna Macy, as a model for resisting the privatization of our pain. Facilitators in the Work That Reconnects Network hold similar spaces around the world.',
        'how': 'Documented in reporting by Inside Climate News, and in each organization’s own pages.',
        'orgs': [
            ['Good Grief Network', 'https://www.goodgriefnetwork.org/', 'Worldwide, online'],
            ['Work That Reconnects Network', 'https://workthatreconnects.org/', 'Worldwide'],
        ],
        'sources': [
            ['Inside Climate News: group sessions for eco-distress', 'https://insideclimatenews.org/?p=85867'],
            ['Good Grief Network: about', 'https://www.goodgriefnetwork.org/?p=4550'],
            ['Psychiatric Times: group interventions for climate distress', 'https://psychiatrictimes.com/view/group-interventions-climate-change-distress'],
        ],
    },
    {
        'id': 'bioregional-finance',
        'kind': 'documented',
        'title': 'Money flowing toward bioregions',
        'waters': ['ocean', 'confluences'],
        'regions': ['world'], 'themes': ['money', 'bio'],
        'text': 'The Regenerative Communities Network is a global learning and action network for regenerative economies rooted in place. It began forming in 2017 with Capital Institute and has been run by its members since 2021. The BioFi Project grew out of a 2024 book on Bioregional Financing Facilities by the BioFi Project, Dark Matter Labs and the Buckminster Fuller Institute, and now helps bioregions design ways to fund regeneration.',
        'how': 'Documented on the organizations’ own pages. RR noticed they share one aim: money that serves the health of a whole bioregion.',
        'orgs': [
            ['Regenerative Communities Network', 'https://capitalinstitute.org/regenerative-communities/', 'Worldwide'],
            ['The BioFi Project', 'https://www.bfi.org/programs/bfi-design-lab/the-biofi-project/', 'Worldwide'],
            ['Dark Matter Labs', 'https://darkmatterlabs.org/', 'Worldwide'],
        ],
        'sources': [
            ['Capital Institute: Regenerative Communities Network', 'https://capitalinstitute.org/regenerative-communities/'],
            ['Cascadia Department of Bioregion: on the RCN', 'https://cascadiabioregion.org/department-of-bioregion/tag/Bioregional+Organizing'],
            ['Buckminster Fuller Institute: the BioFi Project', 'https://www.bfi.org/programs/bfi-design-lab/the-biofi-project/'],
        ],
    },
    {
        'id': 'crisis-whole',
        'kind': 'noticed',
        'title': 'Seeing the crisis whole, and what might grow after growth',
        'waters': ['ocean', 'tributaries', 'groundwater'],
        'regions': ['world'], 'themes': ['see', 'money'],
        'text': 'Planet: Critical, the podcast and newsletter of journalist Rachel Donald, investigates why the world is in crisis, from energy and economics to corruption and power, and carries conversations on degrowth, including with Jason Hickel. The Post Growth Institute explores livelihoods and enterprises that do not depend on endless growth. The Great Simplification, whose reflections inspired RR’s Islands of coherence, looks at energy, our economy and the transition ahead.',
        'how': 'Noticed by RR: all three ask, from their own public pages and episodes, what a good life could look like once endless growth is no longer the goal. This noticing does not claim they know one another.',
        'orgs': [
            ['Planet: Critical', 'https://www.planetcritical.com/', 'Worldwide'],
            ['Post Growth Institute', 'https://postgrowth.org/', 'Worldwide'],
            ['The Great Simplification', 'https://www.thegreatsimplification.com/', 'Worldwide'],
        ],
        'sources': [
            ['Planet: Critical: start here', 'https://www.planetcritical.com/start-here/'],
            ['Degrowth and Ecosocialism | Jason Hickel, on Planet: Critical', 'https://www.planetcritical.com/degrowth-and-ecosocialism-jason-hickel/'],
            ['Post Growth Institute: who we are', 'https://postgrowth.org/who-we-are/'],
        ],
    },
    {
        'id': 'ecocivilization',
        'kind': 'documented',
        'title': 'Ecocivilization: what a world built on interconnection could look like',
        'waters': ['groundwater', 'ocean', 'tributaries'],
        'regions': ['world'], 'themes': ['money', 'see'],
        'text': 'On Accidental Gods, Manda Scott talks with Jeremy Lent about eco-civilization: the future we deserve, and how we might get there. Jeremy, founder of the Deep Transformation Network, asks what our whole world system would look like if it were built on interconnectedness, drawing on the design principles of ecosystems and on our evolved leaning toward justice, mutuality and dignity, the heart of his book Ecocivilization.',
        'how': 'Documented by the episode itself: Jeremy Lent was Manda Scott’s guest on Accidental Gods, and the episode page links his books and the Deep Transformation Network.',
        'orgs': [
            ['Deep Transformation Network', 'https://deeptransformation.network/', 'Online, worldwide'],
            ['Accidental Gods', 'https://accidentalgods.life/', 'England, and online'],
        ],
        'sources': [
            ['Eco-Civilization: the future we deserve and how we will get there, with Jeremy Lent (Accidental Gods)', 'https://pocketcasts.com/podcast/accidental-gods/df44e270-0899-0138-9f62-0acc26574db2/eco-civilisation-the-future-we-deserve-and-how-we-will-get-there-with-jeremy-lent/7fe6aefa-7e70-445b-8b9c-def1bcfee22c'],
            ['Ecocivilization: Making a World that Works for All (Melville House)', 'https://mhpbooks.com/books/ecocivilization'],
        ],
    },
    {
        'id': 'funding-like-water',
        'kind': 'documented',
        'title': 'Funding that flows like water, through relationships',
        'waters': ['groundwater', 'ocean', 'confluences'],
        'regions': ['world'], 'themes': ['money', 'bio'],
        'text': 'What if gathering and sharing money for regenerative work could itself be regenerative, for everyone involved? CoFundEco, a community stewarded by Ben Roberts, grew from the group that wrote r3.0’s Blueprint on Funding Governance for Systemic Transformation, and now puts its ideas into practice. In 2026, r3.0’s Confluencing Fund, which shares funds with bioregional groups, took part as a funding ecosystem node in CoFundEco’s seventh Fund Share, with support from Kinship Earth. In December 2026, Regeneration Pollination partnered with CoFundEco for its monthly gathering, to share Fundshare Eight and CoFundEco’s inquiry into a commons-based pool of investment capital.',
        'how': 'Documented by r3.0: its project page lists CoFundEco as an Advocation Partner continuing the Blueprint 8 work, and the notes of its July 2026 Bioregional Confluencing Community Call describe the Confluencing Fund joining CoFundEco’s Fund Share 7. Regeneration Pollination’s event page describes its December gathering with CoFundEco.',
        'orgs': [
            ['CoFundEco', 'https://www.r3-0.org/project_tag/community/', 'Online, worldwide'],
            ['Regeneration Pollination', 'https://www.regenerationpollination.earth', 'Online, worldwide'],
            ['r3.0', 'https://www.r3-0.org/wp-content/uploads/2022/09/r3.0-Blueprint-8-Funding-Governance-for-Systemic-Transformation.pdf', 'Worldwide'],
        ],
        'sources': [
            ['r3.0 Advocation Partners: Co-creating Funding Ecosystems for Regeneration', 'https://www.r3-0.org/project_tag/community/'],
            ['r3.0 Bioregional Confluencing Community Call, July 2026 (PDF)', 'https://www.r3-0.org/wp-content/uploads/2026/07/r3.0-Bioregional-Confluencing-Community-Call-7-22-2026-Spotlight-Upper-New-Bioregion.pdf'],
            ['r3.0 Blueprint 8: Funding Governance for Systemic Transformation (PDF)', 'https://www.r3-0.org/wp-content/uploads/2022/09/r3.0-Blueprint-8-Funding-Governance-for-Systemic-Transformation.pdf'],
            ['Regeneration Pollination with CoFundEco, 1st Friday, December 2026', 'https://www.regenerationpollination.earth/event-details-registration/rp-with-cofundeco-for-1st-friday-december-2026'],
            ['Ben Roberts on the CoFundEco community (Medium)', 'https://medium.com/@ben_roberts/kudos-for-your-commitment-to-shifting-the-funding-paradigm-for-networks-brendon-and-fito-bec58dd3ea08'],
        ],
    },
    {
        'id': 'reclaiming-progress',
        'kind': 'documented',
        'title': 'Reclaiming progress: counting what growth leaves out',
        'waters': ['groundwater', 'tributaries', 'ocean'],
        'regions': ['world'], 'themes': ['see', 'money'],
        'text': 'On Accidental Gods (episode 364, December 2026), Manda Scott talks with Alex Randall of the Center for Humane Technology about what counts as real progress. Alex, once a UK government policy adviser and a neuroscientist by training, finds our usual idea of progress, measured by growth and technical advance, narrow and young: its side effects are too often passed on to other people, the rest of the living world and the generations to come. Leaded petrol and long-lasting synthetic chemicals show how one innovation can do great harm no one foresaw. He points to practices such as prudent problem solving and yellow teaming, from the Consilience Project and the Civilization Research Institute, which map the wider effects of a change before it is built, and says there is no quick fix.',
        'how': 'Documented by the episode itself: Alex Randall of the Center for Humane Technology was Manda Scott’s guest on Accidental Gods, and the episode page links the papers they discussed.',
        'orgs': [
            ['Accidental Gods', 'https://accidentalgods.life/', 'England, and online'],
            ['Center for Humane Technology', 'https://www.humanetech.com/', 'Worldwide'],
            ['The Consilience Project', 'https://consilienceproject.org/', 'Worldwide'],
        ],
        'sources': [
            ['#364 Reclaiming Progress, with Alex Randall of the Center for Humane Technology', 'https://accidentalgods.life/reclaiming-progress-with-alex-randall-of-the-center-for-humane-technology/'],
            ['Development in Progress, from the Consilience Project', 'https://consilienceproject.org/development-in-progress/'],
            ['Prudent Problem Solving, from the Civilization Research Institute', 'https://www.civilizationresearchinstitute.org/research/prudent-problem-solving/'],
        ],
    },
    {
        'id': 'more-than-rights',
        'kind': 'documented',
        'title': 'More than rights: responsibility, reciprocity, repair',
        'waters': ['tributaries', 'confluences', 'ocean'],
        'regions': ['world'], 'themes': ['see', 'land'],
        'text': 'As rivers, forests and whales are recognized in law, César Rodríguez-Garavito of the MOTH Program at NYU Law proposes four Rs for a living law: rights, responsibility, reciprocity and reparation. He builds on Indigenous declarations that put responsibilities first, among them the Kichwa People of Sarayaku’s Kawsak Sacha, the Living Forest, and He Whakaputanga Moana, the Māori and Pacific Declaration for the Ocean.',
        'how': 'Documented: each source describes this work in its own words. You can meet the four Rs in the Riparian.',
        'orgs': [
            ['Kichwa People of Sarayaku: Kawsak Sacha', 'https://sarayaku.org/en/declaracion-kawsak-sacha-selva-viviente-ser-vivo-y-consiente-sujeto-de-derecho/', 'Ecuadorian Amazon'],
            ['More-Than-Human Life (MOTH) Program, NYU Law', 'https://mothrights.org', 'Worldwide'],
        ],
        'sources': [
            ['MOTH Dispatch: We need more than rights, by César Rodríguez-Garavito (December 2026)', 'https://mothrights.org'],
            ['Te Ao Māori News: leaders sign He Whakaputanga Moana (28 March 2024)', 'https://www.teaonews.co.nz/2024/03/28/maori-king-and-other-indigenous-pacific-leaders-sign-up-to-granting-whales-legal-personhood/'],
        ],
    },
    {
        'id': 'fellowship-to-mycelium',
        'kind': 'documented',
        'title': 'When a fellowship becomes a mycelium',
        'waters': ['groundwater', 'ocean', 'eddies'],
        'regions': ['world'], 'themes': ['see', 'grief'],
        'text': 'After five years and around 300 Fellows, the Bio-Leadership Project chose to close its core Fellowship, deciding a year ahead and writing openly about it in a series called A Story of Endings. Rather than ending, the work is spreading like a mycelium: Fellows now hold their own gatherings, regional programs and tending calls, guided by a handbook from Christina Williams; Jamie Pike leads BiCo, a new cooperative home for nature-centered enterprises; and founder Andres Roberts has opened LIFE SYSTEM STUDIO. An ending made by choice, and handed on with care.',
        'how': 'Documented: the Bio-Leadership Project describes this transition in its own words, in The Evolution of Bio-Leadership (20 October 2026).',
        'orgs': [
            ['The Bio-Leadership Project', 'https://bio-leadership.org/', 'Worldwide'],
            ['LIFE SYSTEM STUDIO', 'https://www.lifesystemstudio.com/', 'Online, worldwide'],
            ['Pale Blue', 'https://paleblueperspective.com/', 'London, Europe and online'],
        ],
        'sources': [
            ['The Evolution of Bio-Leadership (20 October 2026)', 'https://bioleadership.substack.com/p/the-evolution-of-bio-leadership'],
            ['A Story of Endings, a series from the Bio-Leadership Project', 'https://bioleadership.substack.com/s/a-story-of-endings'],
            ['Mycelium News, March 2026: seasonal updates from the Fellows', 'https://bioleadership.substack.com/p/mycelium-news-march-2026'],
        ],
    },
    {
        'id': 'underground-advocates',
        'kind': 'documented',
        'title': 'Underground advocates: fungi, science and law',
        'waters': ['streams', 'confluences', 'ocean'],
        'regions': ['world'], 'themes': ['bio', 'land'],
        'text': 'Mycorrhizal fungi weave much of life together underground. SPUN, the Society for the Protection of Underground Networks, supports local researchers and communities around the world to map them through its Underground Explorers. Since January 2026, SPUN and the MOTH Program at NYU Law have run the Underground Advocates Program, helping those researchers carry fungal science into real protection and policy.',
        'how': 'Documented: SPUN and MOTH describe this partnership on their own pages.',
        'orgs': [
            ['SPUN: Society for the Protection of Underground Networks', 'https://www.spun.earth/', 'Worldwide'],
            ['More-Than-Human Life (MOTH) Program, NYU Law', 'https://mothrights.org', 'Worldwide'],
        ],
        'sources': [
            ['SPUN: Launching the Underground Advocates Program (14 January 2026)', 'https://www.spun.earth/articles/launching-the-underground-advocates-program'],
        ],
    },
    {
        'id': 'rooted-in-place',
        'kind': 'noticed',
        'title': 'From global dread to local roots',
        'waters': ['tributaries', 'local', 'groundwater'],
        'regions': ['world'], 'themes': ['land', 'see'],
        'text': 'In The Raven, journalist and activist Patrick Mazza traces AI, war and climate breakdown to shared roots, and answers by turning toward community in our own bioregions. He draws on David McCloskey, whose Cascadia Institute drew the first map of the Cascadia bioregion in 1988 to help ground people in the wider life of their place. In Europe, Bioregional Weaving Labs weaves people and projects together around the health of whole bioregions.',
        'how': 'Noticed by RR: each, from its own public pages, meets overwhelming global news by grounding in the life of a place. This noticing does not claim they know one another.',
        'orgs': [
            ['The Raven, by Patrick Mazza', 'https://theraven.substack.com/', 'Worldwide'],
            ['Cascadia Institute', 'https://cascadia-institute.org/', 'Cascadia'],
            ['Bioregional Weaving Labs', 'https://bioregionalweavinglabs.org/', 'Europe'],
        ],
        'sources': [
            ['The Raven: Three emerging threats to humanity, all with common roots (1 December 2026)', 'https://theraven.substack.com/p/three-emerging-threats-to-humanity'],
            ['Cascadia Institute: the Master Map of Cascadia', 'https://cascadia-institute.org/'],
        ],
    },
    {
        'id': 'beyond-growth',
        'kind': 'documented',
        'title': 'Economies beyond growth, in conversation',
        'waters': ['ocean', 'confluences', 'groundwater'],
        'regions': ['world'], 'themes': ['money'],
        'text': 'The Post Growth Institute is a co-directed nonprofit, governed collectively across 18 countries, inspired by natural systems to help money, power and resources circulate rather than pool. Its fellows, writers and incubator explore livelihoods and enterprises that do not depend on endless growth. In 2024 its Director of Communications, Priscilla Trịnh, joined Nate Hagens on The Great Simplification, the podcast whose Frankly 167 inspired RR’s Islands of coherence.',
        'how': 'Documented by the Post Growth Institute in its June 2024 Ripples newsletter. RR noticed the shared question: what a good life looks like once growth is no longer the goal.',
        'orgs': [
            ['Post Growth Institute', 'https://postgrowth.org/', 'Worldwide'],
            ['The Great Simplification', 'https://www.thegreatsimplification.com/', 'Worldwide'],
        ],
        'sources': [
            ['Post Growth Institute: who we are', 'https://postgrowth.org/who-we-are/'],
            ['Post Growth Ripples, June 2024', 'https://medium.com/postgrowth/post-growth-ripples-june-2024-56545956d31e'],
        ],
    },
    {
        'id': 'myoho-irb', 'kind': 'documented',
        'title': 'A valley that practices relationship',
        'waters': ['ocean', 'lakes', 'streams'], 'regions': ['world'], 'themes': ['land', 'see'],
        'text': 'Myoho Valley, a nature-based community in the hills of central Portugal, is a partner of the Institute of Relational Being and has become a living lab together with them: a place to practice being in relationship with the valley’s river, olive and cork trees, horses and each other. Residents, guests and volunteers help test ReBe, IRB’s app, as it grows, and make pictures with the valley’s Beings before meetings, so they have a place in decisions about the valley. What they learn flows on to Valley Radio and to the Gathering of Tribes Portugal, 10 to 16 May 2027, where IRB will host the Do Be Nature Camp.',
        'how': 'Documented on Myoho Valley’s living lab page, and by the Institute of Relational Being, their partner in this work.',
        'orgs': [
            ['Myoho Valley', 'https://myohovalley.org/living-lab.html', 'Ficalho, central Portugal'],
            ['Institute of Relational Being', 'https://instituteofrelationalbeing.org', 'Laurel Canyon, Los Angeles, and County Clare'],
        ],
        'sources': [
            ['Myoho Valley: the living lab', 'https://myohovalley.org/living-lab.html'],
            ['Myoho Valley', 'https://myohovalley.org/'],
            ['Gathering of Tribes Portugal 2027', 'https://view.the-gathering.earth/gathering-of-tribes-portugal-2027/'],
        ],
    },
    {
        'id': 'river-guardians', 'kind': 'documented',
        'title': 'A guardian for every stretch of river',
        'waters': ['ocean', 'channels', 'local'], 'regions': ['world'], 'themes': ['water'],
        'text': 'Friends of the Thames hopes that every stretch of the Thames and their tributaries will one day have their own guardian, a person or community group who watches over them and speaks up for it. Their River Director is Paul Powlesland of Lawyers for Nature, who has lived on a boat on the River Roding in East London and tended that river since founding the River Roding Trust in 2019. In late November 2026, Lawyers for Nature and Friends of the Thames became the joint secretariat of the River Thames All-Party Parliamentary Group, chaired by Roz Savage MBE, whose constituency holds the Thames’ source. It is the first such group able to look at a river’s health and governance through Rights of Nature and river guardianship, giving MPs and peers from across the catchment a place to ask what the River Thames themselves need. Its State of the Thames report will gather evidence from citizen scientists along the river. In Kent, Friends of the River Medway have their own River Guardians too.',
        'how': 'The Thames, Roding and Parliament connections are documented by Friends of the Thames and Lawyers for Nature themselves. RR noticed that Friends of the River Medway, already in the Ocean, share the same idea of guardianship.',
        'orgs': [
            ['Friends of the Thames: River Guardians Network', 'https://www.friendsofthethames.org/riverguardiansnetwork', 'The Thames catchment'],
            ['Lawyers for Nature', 'https://www.lawyersfornature.com/', 'Across the UK'],
            ['Friends of the River Medway', 'https://www.formedway.org', 'Kent and Sussex'],
        ],
        'sources': [
            ['Friends of the Thames: River Guardians Network', 'https://www.friendsofthethames.org/riverguardiansnetwork'],
            ['Lawyers for Nature: about us', 'https://www.lawyersfornature.com/about-us'],
            ['Lawyers for Nature on the River Thames APPG (LinkedIn)', 'https://www.linkedin.com/posts/lawyers-for-nature_rightsofrivers-riverthames-riverguardians-activity-7532081526998499328-geIS'],
        ],
    },
    {
        'id': 'two-colabs', 'kind': 'documented',
        'title': 'Two CoLabs, learning together',
        'waters': ['ocean', 'confluences', 'lakes'], 'regions': ['world'], 'themes': ['land', 'bio'],
        'text': 'The International Permaculture CoLab’s GROW Project sets out to offer continuous training to its members and to allied networks, the Global Regeneration CoLab and the Deep Adaptation Forum among them. The two CoLabs, with the Permaculture Association in Britain, have also hosted gatherings together, such as a hackathon for the CoLab’s Funding Circle, which helps permaculture-aligned projects find funding.',
        'how': 'Documented on the International Permaculture CoLab’s Open Collective pages.',
        'orgs': [
            ['International Permaculture CoLab', 'https://perma.earth/', 'Worldwide'],
            ['Global Regeneration CoLab', 'https://sites.google.com/grc.earth/grc-home/home', 'Worldwide'],
        ],
        'sources': [
            ['GROW Project on Open Collective', 'https://opencollective.com/grow-project'],
            ['Funding Circle hackathon announcement', 'https://opencollective.com/permaculture-colab-us/updates/jon-us-for-the-funding-circle-hackathon-this-friday-april-24th'],
        ],
    },
    {
        'id': 'schumacher-seeds', 'kind': 'documented',
        'title': 'Seeds from Schumacher College',
        'waters': ['ocean', 'lakes', 'tributaries'], 'regions': ['world'], 'themes': ['see', 'land'],
        'text': 'Many streams in this River rise from Schumacher College, which for more than thirty years lived at Dartington in Devon, beside the River Dart. The Deep Time Walk was co-created there by Stephan Harding, one of the College’s founders, with Sergio Maraschin. Joe Culhane, co-founder of the Institute of Relational Being, holds an MA in Engaged Ecology from the College, and Eliane Cohen, who founded Siendo Naturaleza in the Peruvian Amazon, studied there too. In many ways RR is part of the College’s legacy.',
        'how': 'Documented by Deep Time Walk, Myoho Valley and the Institute of Relational Being, which shares this lineage.',
        'orgs': [
            ['Schumacher College', 'https://www.schumachercollege.org/', 'South Devon and online'],
            ['Deep Time Walk', 'https://www.deeptimewalk.org/', 'Worldwide'],
            ['Siendo Naturaleza', 'https://www.siendonaturaleza.com/', 'Peruvian Amazon'],
            ['Institute of Relational Being', 'https://instituteofrelationalbeing.org', 'Laurel Canyon, Los Angeles, and County Clare'],
        ],
        'sources': [
            ['Schumacher College', 'https://www.schumachercollege.org/'],
            ['Deep Time Walk: honoring Dr Stephan Harding', 'https://www.deeptimewalk.org/?p=4971'],
            ['Myoho Valley: the living lab (on Joe and IRB)', 'https://myohovalley.org/living-lab.html'],
        ],
    },
    {
        'id': 'hawkwood-meeting-place', 'kind': 'documented',
        'title': 'Where Deep Time and Three Horizons meet',
        'waters': ['ocean', 'lakes', 'confluences'], 'regions': ['world'], 'themes': ['see'],
        'text': 'Hawkwood Centre for Future Thinking, near Stroud, has hosted Deep Time Walk facilitator training and The Patterning of Hope, a retreat for experienced Three Horizons practitioners to deepen their practice together. Its Fellows have included Phoebe Tickell, founder of Moral Imaginations.',
        'how': 'Documented on Hawkwood’s own program and fellowship pages.',
        'orgs': [
            ['Hawkwood Centre for Future Thinking', 'https://www.hawkwoodcollege.co.uk/', 'Near Stroud, Gloucestershire'],
            ['Deep Time Walk', 'https://www.deeptimewalk.org/', 'Worldwide'],
            ['H3Uni', 'https://www.h3uni.org', 'Online'],
        ],
        'sources': [
            ['Hawkwood: our programs', 'https://www.hawkwoodcollege.co.uk/our-programmes'],
            ['Hawkwood: The Patterning of Hope', 'https://www.hawkwoodcollege.co.uk/our-programmes/programme/29588-online-the-patterning-of-hope-information-session'],
            ['Hawkwood: the Fellowship', 'https://www.hawkwoodcollege.co.uk/?p=38960'],
        ],
    },
    {
        'id': 'softening-the-descent', 'kind': 'documented',
        'title': 'Softening the descent, together: from hard truths to local resilience',
        'waters': ['ocean', 'eddies', 'groundwater'], 'regions': ['world'], 'themes': ['see', 'land', 'grief'],
        'text': 'In a December 2026 Guardian interview, the philosopher Rupert Read, who founded the Climate Majority Project, said he now sees the collapse of this civilization as close to certain, and asked how we might soften the descent rather than pretend it away. His answer is local and shared: landscapes tended to hold floods and droughts, more food grown and stored close to home, energy saved together, public spaces restored. In his own Norfolk village he helped start a five-mile network for local sourcing and sharing, and around a hundred neighbors planted a community orchard. He calls the path between utopia and dystopia Thrutopia, an idea the novelist Manda Scott has carried into story through the Thrutopia Writing Masterclass and Accidental Gods. He also speaks honestly of the toll that facing all this has taken on him. If these words weigh heavily, the Eddies hold gentler waters, and you never need to carry this alone.',
        'how': 'Documented in the Guardian’s profile of Rupert Read (1 December 2026), Rupert’s own Substack, and the Climate Majority Project’s and Thrutopia’s pages.',
        'orgs': [
            ['Climate Majority Project', 'https://climatemajorityproject.com/learn-and-join/', 'UK, linking local groups'],
            ['Thrutopia', 'https://thrutopia.life/', 'Online'],
            ['Accidental Gods', 'https://accidentalgods.life/our-podcast/', 'Online'],
        ],
        'sources': [
            ['The Guardian: ‘This civilization is going to collapse’ (1 December 2026)', 'https://www.theguardian.com/lifeandstyle/2026/dec/01/civilisation-is-going-to-collapse-philosopher-rethinking-fight-against-climate-catastrophe'],
            ['Rupert’s Reads: My lunch with The Guardian', 'https://rupertsreads.substack.com/p/my-lunch-with-the-guardian'],
            ['Climate Majority Project: about', 'https://www.climatemajorityproject.com/about'],
        ],
    },
    {
        'id': 'antarctica-tribunal', 'kind': 'documented',
        'title': 'Antarctica’s case, heard in Cape Town',
        'waters': ['ocean', 'groundwater', 'estuary'], 'regions': ['world'], 'themes': ['water', 'see'],
        'text': 'During Antarctica Week in Cape Town, from 30 November to 4 December 2026, the International Rights of Nature Tribunal heard the Antarctica Case, weighing harm to Antarctica and the Beings of the Southern Ocean against the Universal Declaration of the Rights of Mother Earth and the Antarctica Declaration. Some witnesses spoke for whales, bringing evidence of warming, pollution, krill fishing and shipping. The day before, people gathered to sign the Antarctica Declaration, which asks that Antarctica be recognized as an entity with rights of their own, and a voice in decisions about their future. Friends and colleagues of the Institute of Relational Being were part of the week: Alessandro Mazzi, a governance researcher, served as a witness for whales, and Georgina Campbell, a Schumacher College graduate who weaves the Schumacher Global Network with Joe, helped produce the festival.',
        'how': 'The Tribunal and its hearing are documented by the Global Alliance for the Rights of Nature, which founded and holds the Tribunal, and by the Antarctic Rights Initiative, which hosted Antarctica Week. Evidence given for whales was shared publicly by Alessandro Mazzi, and Georgina Campbell shared her part in producing the week; both are named here with Joe’s blessing, as friends and colleagues of IRB.',
        'orgs': [
            ['Global Alliance for the Rights of Nature: the Tribunal', 'https://www.garn.org/rights-of-nature-tribunal/', 'Worldwide'],
            ['Antarctic Rights', 'https://antarcticrights.org/antarctica-week-2026/', 'Cape Town and worldwide'],
        ],
        'sources': [
            ['Antarctic Rights: Antarctica Week 2026, Cape Town', 'https://antarcticrights.org/antarctica-week-2026/'],
            ['GARN: Rights for Antarctica', 'https://www.garn.org/rights-for-antarctica/'],
            ['GARN: International Rights of Nature Tribunal', 'https://www.garn.org/rights-of-nature-tribunal/'],
        ],
    },
    {
        'id': 'law-that-breathes', 'kind': 'documented',
        'title': 'A law that breathes',
        'waters': ['ocean', 'groundwater', 'estuary', 'riparian'], 'regions': ['world'], 'themes': ['see', 'water', 'land'],
        'text': '“Imagine a law that breathes,” writes Sophie Chao, introducing Jenny García Ruales’s book on the Kichwa People of Sarayaku and their Living Forest. The Gaia Foundation’s Earth Jurisprudence update of December 2026 gathers signs of such law taking root in many places at once. Eleven councils in England have adopted the River Avon Bioregional Charter, described as “a community-led alternative to the legal personhood models used elsewhere in the world.” An interspecies council has met beside the Spree in Berlin, and a river assembly in Slovenia. A court in Ecuador applied the Rights of Nature to stop the felling of 267 trees, a ruling that may still be appealed. And Belize, Palau, Colombia and the Dominican Republic have joined the For Nature Coalition of States, begun by Panama, Tonga and Vanuatu.',
        'how': 'Documented: these threads are gathered in the Gaia Foundation’s own update, which links to each source. RR has drawn them together here and has not spoken with the people involved.',
        'orgs': [
            ['The Gaia Foundation: Earth Jurisprudence', 'https://gaiafoundation.org/', 'Brighton, England, and worldwide'],
            ['Kichwa People of Sarayaku: Kawsak Sacha', 'https://sarayaku.org/en/declaracion-kawsak-sacha-selva-viviente-ser-vivo-y-consiente-sujeto-de-derecho/', 'Ecuadorian Amazon'],
        ],
        'sources': [
            ['The Gaia Foundation: Imagining a Law that Breathes, an Earth Jurisprudence update (21 December 2026)', 'https://gaiafoundation.org/imagining-a-law-that-breathes-an-earth-jurisprudence-update/'],
        ],
    },
    {
        'id': 'field-dialogues', 'kind': 'documented',
        'title': 'Snapshots from a living field: listening with the more-than-human',
        'waters': ['ocean', 'groundwater', 'tributaries'], 'regions': ['world'], 'themes': ['see', 'water'],
        'text': 'The Co-creation with the More-than-Human sandbox, a collaboration between the Repatterning Collective and Kincentric Leadership, gathers Field Dialogues from people already co-creating with the living world, each an audio conversation with a written synthesis. Casa Gaia in Spain on listening for what is already speaking; mundo común in Colombia on speculative practice and listening devices; talking salmon in Germany; Obuntu coming home to a wetland in Uganda; the rapid rise of Rights of Nature in the UK; law students in India as truth-seekers for the more-than-human; and multispecies climate justice in Australia, rewriting law for the Beings it has left out.',
        'how': 'Documented by the sandbox itself, in the Repatterning Collective’s Field Dialogues and its December 2026 newsletter, which Joe shared with RR.',
        'orgs': [
            ['The Repatterning Collective', 'https://repatterningcollective.substack.com/', 'Worldwide'],
            ['Kincentric Leadership', 'https://www.kincentricleadership.org/', 'Worldwide'],
        ],
        'sources': [
            ['Field Dialogues (Repatterning Collective)', 'https://repatterningcollective.substack.com/t/field-dialogues'],
            ['Field Dialogue 4: speculative practice as research for sense-waking and world-making', 'https://repatterningcollective.substack.com/p/field-dialogue-4-speculative-practice'],
            ['Field Dialogue 6: the rapid rise of Rights of Nature in the UK', 'https://repatterningcollective.substack.com/p/field-dialogue-6-the-rapid-rise-of'],
            ['Co-creation with the More-than-Human sandbox (Open Collective)', 'https://opencollective.com/repatterning-collective/updates/co-creation-with-the-more-than-human-sandbox'],
        ],
    },
    {
        'id': 'sharing-power', 'kind': 'documented',
        'title': 'Platforms that share power with the people who make them',
        'waters': ['ocean', 'groundwater', 'confluences'], 'regions': ['world'], 'themes': ['money'],
        'text': 'Some of the tools people use to find each other and decide together are owned and governed by the people who make and use them. Loomio, born in Wellington out of Occupy and prototyped in the Enspiral network, is “a worker-owned software co-operative”; when Loomio raised investment in 2016, they used shares that give investors no say in running the co-operative. Hylo, maintained by Terran Collective, is “open source, non-profit, and community-governed”. And the Enspiral Foundation is a charitable company owned by its stewards, funded by contributions that each person chooses for themselves. A 2017 Institute for the Future guide, Designing positive platforms, gathers such practices into five principles: inclusion, participation, autonomy, recognizing the value people bring, and caring for their welfare.',
        'how': 'Documented on each organization’s own pages, and in Better Work Together and Designing positive platforms, which Joe shared with RR.',
        'orgs': [
            ['Enspiral', 'https://www.enspiral.com', 'Aotearoa New Zealand and worldwide'],
            ['Loomio', 'https://www.loomio.com/about', 'Wellington, Aotearoa New Zealand'],
            ['Hylo', 'https://www.hylo.com/', 'Worldwide'],
        ],
        'sources': [
            ['About Loomio', 'https://www.loomio.com/about'],
            ['Loomio: how we raised ethical investment (2016)', 'https://www.loomio.com/blog/2016/04/28/how-loomio-raised-ethical-investment-and-made-our-social-mission-even-stronger'],
            ['Enspiral Foundation, in the Enspiral Handbook', 'https://handbook.enspiral.com/foundation/index.html'],
            ['Hylo: about', 'https://hylo.com/about'],
        ],
    },
    {
        'id': 'fibersheds', 'kind': 'documented',
        'title': 'Fibersheds on two shores: clothing grown close to home',
        'waters': ['ocean', 'groundwater', 'local'], 'regions': ['world', 'la'], 'themes': ['land'],
        'text': 'Fibershed, rooted in Northern California, develops “regional fiber systems that build ecosystem and community health”, and its affiliates now gather fiber communities in many regions. Southern California Fibershed links textile artists, fiber farmers and mills from San Luis Obispo to San Diego, including Los Angeles. In the South West of England, South West England Fibreshed gathers growers and makers, and Zoe Gilbertson’s Liflad helps flax and linen return to Devon, through Devon Grows Flax and the UK Bast Fibre Network. Zoe’s Churchill Fellowship research took her to fiber projects in Europe and North America, including fibershed allies in Canada and the US.',
        'how': 'Documented on Fibershed’s affiliate pages, Liflad’s own pages and the Churchill Fellowship’s profile of Zoe Gilbertson.',
        'orgs': [
            ['Fibershed', 'https://fibershed.org/mission-vision/', 'Northern California and worldwide'],
            ['Southern California Fibershed', 'https://fibershed.org/affiliate/southern-california-fibershed/', 'Southern California'],
            ['South West England Fibreshed', 'https://fibershed.org/affiliate/south-west-england-fibreshed/', 'South West England'],
            ['Acadiana Fibershed', 'https://fibershed.org/affiliate/acadiana-fibershed/', 'Southwest Louisiana'],
            ['Liflad', 'https://www.liflad.co.uk/', 'South Devon, England'],
        ],
        'sources': [
            ['Fibershed: mission and vision', 'https://fibershed.org/mission-vision/'],
            ['Churchill Fellowship: Zoe Gilbertson', 'https://churchillfellowship.org/ideas-experts/fellows-directory/zoe-gilbertson/'],
            ['Resilience.org: Zoe Gilbertson on bioregional fibersheds', 'https://www.resilience.org/stories/2024-11-14/zoe-gilbertson-on-bioregional-fibersheds-new-fashion-commons/'],
        ],
    },
    {
        'id': 'ai-in-service-of-life', 'kind': 'noticed',
        'title': 'Asking what AI is for: life at the center',
        'waters': ['ocean', 'groundwater'], 'themes': ['see'],
        'text': 'Three voices are asking, each in their own way, what artificial intelligence is for. The Ecocivilisation Movement’s AI Challenged Manifesto, published in December 2026, chooses “to put life at the centre of intelligence”, and names the freedom to use AI, “to refuse it and to remain capable without it.” The BioFi Project asks whether AI can help regenerate a place: when AI is worth its costs, who decides what local knowledge becomes data, and how communities keep control of it. And Madelaine Ley, a philosopher of technology and spiritual ecologist, offers 12 Gestures: Ethics for Bewildering Times, for meeting the questions of this time with spaciousness rather than hurry. On the River, Meeting the Newcomer holds the same questions as a short journey, and How RR uses AI says what RR itself has promised.',
        'how': 'Noticed by RR: all three ask how AI might serve life, in words on their own pages. This noticing does not claim the three know one another. Joe Culhane of the Institute of Relational Being signed the manifesto in his own name.',
        'orgs': [
            ['The Ecocivilisation Movement', 'https://www.ecocivilisation.earth/manifesto/', 'Worldwide'],
            ['The BioFi Project', 'https://thebiofiproject.substack.com/p/can-ai-catalyze-the-regeneration', 'Online'],
            ['Madelaine Ley', 'https://www.madelaineley.com/12-gestures-info', 'Online'],
        ],
        'sources': [
            ['The AI Challenged Manifesto', 'https://www.ecocivilisation.earth/manifesto/'],
            ['The BioFi Project: Can AI Catalyze the Regeneration of Place?', 'https://thebiofiproject.substack.com/p/can-ai-catalyze-the-regeneration'],
            ['Madelaine Ley: 12 Gestures', 'https://www.madelaineley.com/12-gestures-info'],
        ],
    },
]


def main():
    data = {'as_of': AS_OF, 'threads': THREADS}
    out = ROOT / 'data' / 'threads.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
    block = '/*THREADS*/' + json.dumps(data, ensure_ascii=False) + '/*END THREADS*/'
    pages = []
    for page in sorted((ROOT / 'source').glob('*.dc.html')):
        t = page.read_text()
        t2, n = re.subn(r'/\*THREADS\*/.*?/\*END THREADS\*/', lambda m: block, t, flags=re.S)
        if n:
            page.write_text(t2)
            pages.append(page.name.split('.')[0])
    print(f'{len(THREADS)} threads written to data/threads.json and', ', '.join(pages))


if __name__ == '__main__':
    main()
