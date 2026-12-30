#!/usr/bin/env python3
"""RR's living partner index.

One list of partner organizations, used by the Ocean page (and ready for other
waters). Add or correct a partner here once, then run:

    python3 tools/partners.py

It writes data/partners.json (which the pages load) and refreshes the copy
embedded in each page that shows partners. 'shaped' marks entries a partner
has reviewed and shaped themselves.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

PARTNERS = [
 {
  "name": "The Næss",
  "place": "Near Alcobaça, on Portugal’s Silver Coast",
  "text": "In its own words, “a place for questions that change how we live”, where ancient practices meet ideas about consciousness, community and life on a changing planet. Jeremy Arnold, a Schumacher College graduate and friend of IRB, created The Næss as a place to slow down, learn together and talk honestly about how we live, with retreats, workshops and longer programs.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.thenaess.pt",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Acadiana Fibershed · Acadian Brown Cotton",
  "place": "Lafayette and 22 parishes of southwest Louisiana",
  "text": "A Fibershed affiliate that is, in its own words, “dedicated to preserving the Acadian Brown Cotton heirloom seed”, a naturally brown cotton long grown, spun and woven by Acadian families. In 2017 only two people were known to hold the seed. Founded by Sharon Gordon Donnan, a friend and colleague of IRB’s co-founder Joe Culhane, the group now banks seed (sharing some with the Cade Farm Seed Bank at the University of Louisiana at Lafayette), works with farmers committed to growing responsibly, and is developing a supply chain “that will support a sustainable fashion industry” close to home.",
  "theme": "Clothing and fiber",
  "k": "land",
  "href": "https://www.acadianbrowncotton.com",
  "founder": "",
  "shaped": False
 },
 {
  "name": "New York Textile Lab",
  "place": "Yorktown Heights, New York",
  "text": "Founded by Laura Sansone, a designer and teacher, New York Textile Lab makes what it calls “climate-beneficial textiles and goods” with the farms of its Carbon Farm Network, which grow fiber in New York State in ways that build soil. Each year, with the New York Fibershed, it opens one of those farms to visitors.",
  "theme": "Clothing and fiber",
  "k": "land",
  "href": "https://www.newyorktextilelab.com/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Ecdysis Foundation",
  "place": "Blue Dasher Farm, Estelline, South Dakota",
  "text": "In its own words, “conducting the science used to spur a social movement in regenerative agriculture.” Led by Dr. Jonathan Lundgren from a working regenerative farm, Ecdysis does research that farmers, ranchers and beekeepers help shape, and shares what it learns with farmers at no cost. Its 1000 Farms Initiative has visited more than 2,000 farms across North America and beyond.",
  "theme": "Farming with the living world",
  "k": "land",
  "href": "https://www.ecdysis.bio/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "National Center for Appropriate Technology (NCAT)",
  "place": "United States",
  "text": "“A trusted partner in the field.” Through its ATTRA program, NCAT offers “resources, events, and trusted support for farmers, ranchers, and other land stewards”, with a line to ask an agriculture expert. Its work also includes Armed to Farm trainings for military veterans, Soil for Water, a Wool Quality Improvement Program, and programs for Latinos and women in agriculture.",
  "theme": "Farming with the living world",
  "k": "land",
  "href": "https://www.ncat.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "XTANT",
  "place": "Mallorca, Spain, and Kutch, India",
  "text": "A yearly gathering that is, in its own words, “committed as we are to celebrating the diversity and local character of artisan craft”, bringing textile artisans and craft traditions from around the world together in Mallorca each spring. Its sister gathering, YATRA, holds its first edition in Bhuj, Kutch, from 29 January to 1 February 2027.",
  "theme": "Clothing and fiber",
  "k": "land",
  "href": "https://www.xtant.io/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Bioregion0",
  "place": "The Sierra Nevada de Santa Marta, Colombia",
  "text": "In its own words, “a planetary prototype for bioregional regeneration”, grown from the International Regenerative Alliance and centered on the Sierra Nevada de Santa Marta. The Arhuaco, Kogui, Wiwa and Kankuamo peoples hold, in the project’s words, “full authority over territory, knowledge and decisions”, and bioregional organizers work in service of that: ancestral governance, storytelling, finance that does not extract, ecological regeneration and technology the peoples themselves govern. “We are not organizing the Mountain. The Mountain is organizing us.” Shared by Tijn Tjoelker, Daughter of The Mountain and Peace With Nature Studios.",
  "theme": "Bioregional",
  "k": "bio",
  "href": "https://regenerativealliance.substack.com/p/introducing-bioregion0",
  "founder": "",
  "shaped": False
 },
 {
  "name": "The Gaia Foundation",
  "place": "Brighton, England, with partners across Africa, South America and beyond",
  "text": "In its own words, “a small, international organisation” that works “with nature and her custodians to heal life in all forms”, founded by Liz Hosken and Edward Posey with change-makers from the global South. Its work spans food and seed sovereignty, Earth Jurisprudence, life beyond extractivism, and sacred lands and waters. Gaia accompanies the African Earth Jurisprudence Collective, and gathers Earth-centered law and story from around the world in a regular Earth Jurisprudence update.",
  "theme": "Rights of Nature",
  "k": "justice",
  "href": "https://gaiafoundation.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "MatriCulture School",
  "place": "Narni, Umbria, Italy, with programs in Portugal and beyond",
  "text": "The Feminine Wisdom MatriCulture School, founded by Sabina Santovetti, a fellow Schumacher College graduate (Ecological Design Thinking), architect turned ecological activist and facilitator of the Work That Reconnects. In its own words, a place to study and practice “ecological and spiritual values”, “to co-create beauty, to restore harmony, to walk gently and powerfully on this Earth”. Its SHE-EDE, a women’s Ecovillage Design Education certified by Gaia Education, teaches women to design regenerative communities, drawing on modern matriarchal studies, ecovillage design and the cycles of life, Moon and Sun.",
  "theme": "Earth-centered learning",
  "k": "see",
  "href": "https://www.matriculture.net/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Liflad",
  "place": "South Devon, England",
  "text": "In their own words, “a not-for-profit Design Lab developing strategy and practice to enable meaningful livelihoods rooted in nature and community”, founded by Zoe Gilbertson, a designer, ecologist and Schumacher College graduate. Liflad helps flax and linen return to the UK: Devon Grows Flax, with Transition Town Totnes, invites people of all ages to grow flax and turn it into cloth; the UK Bast Fibre Network connects growers of flax, hemp and nettle; and Common Cloth Works grows flax, natural dyes and linen on a small South Devon farm.",
  "theme": "Clothing and fiber",
  "k": "land",
  "href": "https://www.liflad.co.uk/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Fibershed",
  "place": "Northern California, with affiliates around the world",
  "text": "In their own words, “a non-profit organization that develops regional fiber systems that build ecosystem and community health”: linking clothing to the local fields where it grows, rebuilding regional manufacturing, and sharing soil-to-soil fiber and dye systems. Fibershed affiliates now gather fiber communities in many regions, including Southern California and the South West of England.",
  "theme": "Clothing and fiber",
  "k": "land",
  "href": "https://fibershed.org/mission-vision/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Southern California Fibershed",
  "place": "From San Luis Obispo to San Diego, including Los Angeles",
  "text": "A Fibershed affiliate since 2019, bringing together textile artists, designers, fiber farmers, processing mills, suppliers and retailers across Southern California, with resources and events for the region’s fiber community.",
  "theme": "Clothing and fiber",
  "k": "land",
  "href": "https://fibershed.org/affiliate/southern-california-fibershed/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Fashion Act Now",
  "place": "United Kingdom",
  "text": "A grassroots, people-powered group “demanding and enabling a radical de-fashion future”. Their OurCommon.Market is a not-for-profit gathering space that makes community clothing projects visible: clothes swaps, visible mending and upcycling workshops.",
  "theme": "Clothing and fiber",
  "k": "land",
  "href": "https://www.ourcommon.market/about",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Enspiral",
  "place": "Aotearoa New Zealand, with Enspiral Europe and members around the world",
  "text": "In their own words, “a network of groups and people, a DIY collective of social enterprises, ventures, and individuals”, with one social mission: “more people working on stuff that matters.” Since 2010, Enspiral has experimented with sharing ownership, power, money and care: Loomio, the worker-owned co-operative whose tool helps groups decide together, was prototyped there, and Cobudget helps groups spend shared money together. Their co-written book, Better Work Together, and their open Handbook of agreements share what they have learned, including what didn’t work.",
  "theme": "Systems and new economies",
  "k": "money",
  "href": "https://www.enspiral.com",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Green School Bali",
  "place": "Bali, Indonesia, with sister Green Schools in New Zealand and South Africa",
  "text": "A school in Bali, opened in 2008 by John and Cynthia Hardy, where, in their words, “learning and nature thrive together”. Their mission is “to create a global community of learners, making our world sustainable”, and their campus also gathers educators, young changemakers and lifelong learners from around the world.",
  "theme": "Earth-centered learning",
  "k": "see",
  "href": "https://bali.greenschool.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Parayma",
  "place": "Online, with retreats in Switzerland",
  "text": "In their own words, “the support hub for changeworkers, social entrepreneurs, and aspiring systems change leaders”, founded by Nora Wilhelm. Free workshops and tools for seeing systems (the iceberg model, ecosystem maps, paradigm shifts), mentoring, a fellowship and gentle retreats for rest and reconnection, so the people tending change can keep tending themselves too. Their guided journal, Finding Purpose, Seeding Change, arrives in February 2027.",
  "theme": "Systems and new economies",
  "k": "see",
  "href": "https://www.parayma.co/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "The Plant Initiative",
  "place": "Online, with talks, recordings and a podcast open to everyone",
  "text": "Building, in their own words, “a movement to increase respect for plants”, whom they see as aware and intelligent Beings. Through free online talks (on the ethics of caring about plants, art made for other species, and corn as a partner and gift giver), a podcast, small grants to kindred groups and a Plant Networking group on Hylo, The Plant Initiative invites people to meet plants as relatives rather than resources.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://plantinitiative.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Voices of Emergence",
  "place": "Online: a podcast, essays, circles and learning journeys",
  "text": "Stewarded by Alex de Carvalho and Rudy de Waele, and in their own words “a learning ecology for times of profound transition”. It began as a podcast of conversations and has grown into essays, gatherings, circles and learning journeys, such as Liminal Soil, rooted in Joanna Macy’s Work That Reconnects. It offers shared inquiry rather than fixed answers.",
  "theme": "Listening and learning",
  "k": "see",
  "href": "https://voicesofemergence.substack.com/",
  "founder": "Stewarded by Alex de Carvalho and Rudy de Waele",
  "shaped": False
 },
 {
  "name": "Regenerators",
  "place": "A collective with members in Denmark, the UK, Belgium, Canada, the US and beyond",
  "text": "A collective, in their own words “coming together to aid the transformation to a society build on regenerative principles”, through a regenerative and collaborative innovation ecosystem that banks on diversity and creativity. Its work with teams and organizations includes honoring what is ending, as well as what is being born.",
  "theme": "Regenerative innovation",
  "k": "see",
  "href": "https://www.regenerators.co/",
  "founder": "Initiated in 2018 by Laura Storm, co-author of Regenerative Leadership",
  "shaped": False
 },
 {
  "name": "ReHuman School",
  "place": "Online, rooted on Turtle Island",
  "text": "In their own words, “Indigenous-led online courses mobilizing humanity toward biocultural restoration”: Becoming a Regenerative Human, Indigenous Regenerative Food Systems, Native Science, Indigenous Perspectives on AI and more. Dr. Lyla June Johnston, an Indigenous musician, scholar and community organizer of Diné, Tsétsêhéstâhese and European lineages, is Dean of Instruction. “No one is turned away for lack of funds.”",
  "theme": "Indigenous-led learning",
  "k": "land",
  "href": "https://www.rehuman.earth/",
  "founder": "Hallie Sanclemente Morrison is Director; Lyla June Johnston, PhD, is Dean of Instruction",
  "shaped": False
 },
 {
  "name": "Global Alliance for the Rights of Nature (GARN)",
  "place": "A network of organizations and people in over 100 countries, on six continents",
  "text": "Since 2010, a global network working for laws that recognize the rights of natural communities, rather than treating nature as property. GARN founded and holds the International Rights of Nature Tribunal, where people speak for rivers, forests, oceans and the Beings who live in them, with Indigenous Peoples’ voices and solutions given particular weight. With the Antarctic Rights Initiative, GARN works for rights for Antarctica, and its Eco Jurisprudence Monitor tracks Earth-centered laws around the world.",
  "theme": "Rights of Nature",
  "k": "justice",
  "href": "https://www.garn.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Friends of the River Medway",
  "place": "Along the River Medway, from the High Weald of Sussex through Kent to the Thames estuary, England",
  "text": "Working to restore the Medway to good health and to renew people’s relationship with her, through three streams of work: the practical, the legal and the sacred. River Guardians, citizen science and litter picks, pledges anyone can make, and a pilgrimage along the whole river, from source to sea. Their pilgrimage, and the gathering of councillors it brought together, helped catalyze Maidstone Borough Council’s Rights of Nature Framework in 2026.",
  "theme": "Rivers and waters",
  "k": "water",
  "href": "https://www.formedway.org",
  "founder": "",
  "shaped": False
 },
 {
  "name": "East Yard Communities for Environmental Justice",
  "place": "Commerce, East Los Angeles, Southeast Los Angeles and Long Beach, California",
  "text": "A community organization, served by and for residents, working toward a safe and healthy environment for communities that suffer most from industrial pollution. One of the frontline wellsprings of the Delta.",
  "theme": "Justice and mutual aid",
  "k": "justice",
  "href": "https://eycej.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Centre for Environmental Justice, Community Law & Mediation",
  "place": "Coolock, Dublin, and Limerick, Ireland",
  "text": "Ireland’s first center for environmental justice, opened in 2021, offering free legal advice clinics, community talks and law reform so that low-income and marginalized communities are not left carrying the costs of climate change.",
  "theme": "Justice and mutual aid",
  "k": "justice",
  "href": "https://communitylawandmediation.ie/centre-for-environmental-justice/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Para Kore",
  "place": "Marae across Aotearoa New Zealand",
  "text": "A kaupapa Māori charitable trust educating and advocating from a Māori worldview for zero-carbon, zero-waste whānau, hapū, iwi and communities, grounded in relationship with Papatūānuku and Ranginui.",
  "theme": "Justice and mutual aid",
  "k": "justice",
  "href": "http://parakore.maori.nz/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Climate Justice Alliance",
  "place": "Across the United States",
  "text": "A national alliance of frontline communities and organizations rooted in Indigenous, Black, Latino, Asian Pacific Islander and working-class communities, advancing a just transition and building local, regenerative economies.",
  "theme": "Justice and mutual aid",
  "k": "justice",
  "href": "https://climatejusticealliance.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "The Ecocivilisation Movement",
  "place": "Worldwide",
  "text": "A global network and community which describes itself as “a growing field of resonance”, and aims “to hold a safe space for the emergence of knowledge, wisdom and best case practices”. Curators, regional ambassadors and country chairs gather people in many places, and the movement says: “We treat knowledge as a universal good.” In December 2026 the movement published the AI Challenged Manifesto, “for life-affirming, Earth-centric future”. The manifesto calls artificial intelligence “a mirror, an amplifier and a test of humanity”, and chooses “to put life at the centre of intelligence”. Anyone may read and sign. (Not to be confused with Jeremy Lent’s book Ecocivilization, named under the Deep Transformation Network in this Ocean. The two share a hope and a word.)",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.ecocivilisation.earth/",
  "links": [["The AI Challenged Manifesto", "https://www.ecocivilisation.earth/manifesto/"], ["About the movement", "https://www.ecocivilisation.earth/about-us/"]],
  "founder": "Founded by Violeta Bulc",
  "shaped": False
 },
 {
  "name": "Further Afield",
  "place": "Nomadic: Canada and the UK, with gatherings at research stations",
  "text": "In its own words, “a nomadic, translocal research entity”, weaving regenerative design, biology, ecology and systems thinking, so that science, design and the knowledge of a place can inform one another. Its series How to Participate in Life Centric Practice gathers designers and scientists at research stations in different bioregions; the first, Kelp as Living Systems Partner, meets Kelp at Bamfield Marine Sciences Centre on Vancouver Island, within the traditional territory of the Huu-ay-aht First Nations, with the Kelp Rescue Initiative.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.furtherafield.ca/about",
  "links": [["Kelp as Living Systems Partner", "https://www.furtherafield.ca/course-detail"]],
  "founder": "Founded by Jessica Riquetti and Judith van den Boom",
  "shaped": False
 },
 {
  "name": "Deep Transformation Network",
  "place": "Online, a global community",
  "text": "A global online community, founded by author Jeremy Lent in 2022, for people who recognize that our civilization is in crisis and want to help facilitate a deep transformation toward a life-affirming future on a regenerated Earth. Members meet in online conversations and regular live gatherings exploring pathways to an ecological civilization. Jeremy's books trace the roots of our crises and the way through: The Patterning Instinct, The Web of Meaning, and Ecocivilization: Making a World that Works for All (Melville House, 2026), which imagines a world system built on the design principles of ecosystems. He also founded the Liology Institute.",
  "theme": "Systems and new economies",
  "k": "money",
  "href": "https://deeptransformation.network/",
  "links": [["Jeremy Lent", "https://www.jeremylent.com/"], ["Ecocivilization, the book", "https://mhpbooks.com/books/ecocivilization"], ["Patterns of Meaning, his writing", "https://patternsofmeaning.com/"]],
  "founder": "Founded by Jeremy Lent",
  "shaped": False
 },
 {
  "name": "Center for Humans & Nature",
  "place": "Libertyville, Illinois, forty miles north of Chicago, on the ancestral homelands of the Council of Three Fires (Potawatomi, Ojibwa and Ottawa), and online",
  "text": "A publisher, forum and place for exploring, connecting and nurturing our understandings of the natural world, and our responsibilities to the wider community of life. Humans & Nature Press publishes books and digital writing on what it means to be human in an interconnected world, including the Questions for a Resilient Future series and Minding Nature. Recent books include Invitation to Listen, by Robin Wall Kimmerer, in English with Potawatomi translation, and A Stone Made of Circle: An Island Waybook, by Hannah Close, a friend and colleague of IRB. Humans & Nature Farm is where, in their words, ideas take root.",
  "theme": "Imagination and story",
  "k": "see",
  "href": "https://humansandnature.org/",
  "links": [["Humans & Nature Press", "https://humansandnature.org/press/"], ["Questions for a Resilient Future", "https://humansandnature.org/questions/"], ["A Stone Made of Circle, by Hannah Close", "https://humansandnature.org/shop/a-stone-made-of-circle-an-island-waybook/"]],
  "founder": "Founded by Strachan Donnelley",
  "shaped": False
 },
 {
  "name": "Accidental Gods",
  "place": "England, gathering online with people around the world",
  "text": "A podcast and membership program exploring how we might create a future we would be proud to leave to the generations to come. Each week the podcast meets people at the leading edge of regenerative change, living that future into being. Two sister strands grow from the same soil: Dreaming Awake, a training in contemporary shamanic practice, and the Thrutopia Writing Masterclass, for writers who want to tell the stories we lack, of how we come through to a future worth living in. Open Gatherings run online, and a free newsletter is on offer.",
  "theme": "Imagination and story",
  "k": "see",
  "href": "https://accidentalgods.life/",
  "links": [["The Accidental Gods podcast", "https://accidentalgods.life/our-podcast/"], ["Thrutopia Writing Masterclass", "https://thrutopia.life/"], ["Dreaming Awake", "https://dreamingawake.co.uk/"]],
  "founder": "Hosted by novelist Manda Scott, author of the Thrutopian novel Any Human Power",
  "shaped": False
 },
 {
  "name": "Deep Time Walk",
  "place": "From the UK, with walks led by volunteer facilitators around the world",
  "text": "A guided walk of about 4.6 kilometers through 4.6 billion years of Earth’s story, so that each meter carries about a million years, and all of human history fits into the last few steps. Co-created in 2007 at Schumacher College by Dr Stephan Harding and geologist Sergio Maraschin, and offered by Deep Time Walk CIC, a small not-for-profit. Walks are led by a global community of volunteer facilitators, and an app lets you take the journey yourself, anywhere, at your own pace.",
  "theme": "Earth-centered learning",
  "k": "see",
  "href": "https://www.deeptimewalk.org/",
  "links": [["Find a Deep Time Walk near you", "https://events.deeptimewalk.org/"]],
  "also": "On the West Coast, or anywhere in the continental United States? You can also invite Joe, from the Institute of Relational Being, to lead a walk for your group.",
  "alsoHref": "mailto:info@instituteofrelationalbeing.org?subject=Inviting%20Joe%20to%20lead%20a%20Deep%20Time%20Walk",
  "alsoCta": "Invite Joe to lead a walk",
  "founder": "",
  "shaped": False
 },
 {
  "name": "7th Generation Labs",
  "place": "Oak Harbor, Washington, gathering online with people in the Americas and Europe",
  "text": "Creating the space to learn what matters. 7th Generation Labs shares the work of Paula Underwood (1932–2000), Turtle Woman Singing, keeper of The Walking People, an oral history that carries the Learning Way, with permission from her publishing house, Tribe of Two Press. They host the Learning Way Lodge, a free monthly listening circle, and offer the Walking People Audio Library of stories as documents and recordings.",
  "theme": "Listening and learning",
  "k": "see",
  "href": "https://7thgenerationlabs.com",
  "founder": "",
  "shaped": False
 },
 {
  "name": "The BioFi Project",
  "place": "Southern Blue Ridge Mountains of Appalachia, working across the Americas",
  "text": "A think-and-do tank partnering with communities to build place-based economies that regenerate, rather than deplete, the ecological and social systems they are part of. Home of Bioregional Financing Facilities, a growing resource library and monthly Deep Dives.",
  "theme": "Economies that work with life",
  "k": "money",
  "href": "https://thebiofiproject.substack.com/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Planet: Critical",
  "place": "Independent, with readers in 188 countries",
  "text": "Journalist Rachel Donald investigates why the world is in crisis, and what to do about it, connecting energy, economics, ecology, politics and power through a podcast, essays and investigations into climate corruption. Free for everyone, carried by readers who choose to support it. Some of it is heavy, so take it gently; the Eddies are here if you need rest.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.planetcritical.com/",
  "founder": "Created by journalist Rachel Donald",
  "shaped": False
 },
 {
  "name": "Unearthodox",
  "place": "Versoix, near Geneva, Switzerland, working worldwide",
  "text": "Grown from the legacy of the Luc Hoffmann Institute, Unearthodox drives systems change through social innovation, so that people and the rest of nature can thrive together. It supports edge-walking innovators through its Exploration Co-Lab, rethinks innovation with the Post Growth Institute, and shares essays from the people it convenes in its Deep Dives.",
  "theme": "Regenerative innovation",
  "k": "see",
  "href": "https://unearthodox.substack.com",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Becoming Crew",
  "place": "England, with gatherings on the land near Bath and online",
  "text": "An action learning collective guiding Earth-centered learning journeys and gatherings, in service to life: connection, cooperation and creativity, lived through ongoing practice. Home of The Spaceship Earth Podcast, hosted by Dan Burgess.",
  "theme": "Earth-centered learning",
  "k": "see",
  "href": "https://www.becomingcrew.com/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Regenesis Institute for Regenerative Practice",
  "place": "Santa Fe, New Mexico, with cohorts around the world",
  "text": "Education and support for practitioners of regenerative development: bringing human activity back into alignment with the living systems that sustain it, by understanding the uniqueness of each place.",
  "theme": "Regenerative development",
  "k": "see",
  "href": "https://www.regenerat.es/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Post Growth Institute",
  "place": "Collectively governed across 18 countries",
  "text": "Exploring a just and livable world beyond capitalism, and nurturing ideas, programs and alliances that help money, power and resources circulate in local communities and the global economy.",
  "theme": "Economies beyond growth",
  "k": "money",
  "href": "https://postgrowth.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Hometree",
  "place": "Co. Clare, Ireland",
  "text": "Restoring native woodland and temperate rainforest in the west of Ireland.",
  "theme": "Woodland and land",
  "k": "land",
  "href": "https://www.hometree.ie/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Bioregional Learning Centre",
  "place": "South Devon, England",
  "text": "Bioregioning and learning journeys toward a resilient region.",
  "theme": "Bioregional",
  "k": "bio",
  "href": "https://www.bioregion.org.uk/about",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Good Grief Network",
  "place": "Worldwide",
  "text": "Peer support for people overwhelmed by the state of the world.",
  "theme": "Grief and care",
  "k": "grief",
  "href": "https://www.goodgriefnetwork.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Regenerative Communities Network",
  "place": "Worldwide",
  "text": "Place-based transformation toward regenerative economies.",
  "theme": "Economics and finance",
  "k": "money",
  "href": "https://capitalinstitute.org/regenerative-communities/",
  "founder": "Convened by Capital Institute, now run by its members",
  "shaped": False
 },
 {
  "name": "Bioregional Earth",
  "place": "Worldwide, rippling out from the Greater Tkaronto Bioregion",
  "text": "A pathway for regenerating Earth one bioregion at a time, from Joe Brewer's Design Pathway for Regenerating Earth and the many people weaving with him. Living Flows, a Design School, and a hope for a thousand Bioregional Learning Centres by 2035.",
  "theme": "Bioregional",
  "k": "bio",
  "href": "https://www.bioregionalearth.org",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Ecological Design Collective",
  "place": "Roots in Baltimore, relations around the world",
  "text": "A community for radical ecological imagination and collaboration: talks, workshops, exhibitions, an opportunities board, and Litter, its journal of essays and conversations.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://ecodesigncollective.org",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Transition Network",
  "place": "Worldwide",
  "text": "Local groups working on food, energy, repair and community.",
  "theme": "Bioregional",
  "k": "bio",
  "href": "https://maps.transitionnetwork.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Siendo Naturaleza",
  "place": "Peruvian Amazon",
  "text": "A learning center for land-based learning and regeneration, with short courses in regenerative agriculture, systems thinking and deep ecology.",
  "theme": "Woodland and land",
  "k": "land",
  "href": "https://www.siendonaturaleza.com/",
  "founder": "Founded by Eliane Cohen, a Schumacher College alumna and a longtime collaborator of IRB",
  "shaped": False
 },
 {
  "name": "Third Horizon Earth",
  "place": "Geneva and worldwide",
  "text": "A nonpartisan knowledge and practice platform connecting regenerative pioneers to accelerate regenerative development.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://thirdhorizon.earth/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "The Emergence Network",
  "place": "Worldwide",
  "text": "A planetary network of care and inquiry, exploring postactivism and making sanctuary.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://emergencenetwork.org/",
  "founder": "Founded by Báyò Akómoláfé",
  "shaped": False
 },
 {
  "name": "Institute for Practical ekoPhilosophy",
  "place": "Europe and online",
  "text": "Philosophy as a practical response to the crises of our time: PhilosophyGyms and the Life as Lab Fellowship.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.institute-pep.com/",
  "founder": "Founded and led by Dr Jessica Böhme",
  "shaped": False
 },
 {
  "name": "Dark Matter Labs",
  "place": "Worldwide",
  "text": "Optionality, risk-in capital and bioregional finance.",
  "theme": "Economics and finance",
  "k": "money",
  "href": "https://optionality.darkmatterlabs.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "The Xerces Society for Invertebrate Conservation",
  "place": "Portland, Oregon, working across North America and beyond",
  "text": "Caring for the living world through the conservation of invertebrates and their habitats: bees, butterflies, fireflies, freshwater mussels and the many small Beings who hold food webs together. Science-led, with community science, habitat restoration, pesticide reduction and advocacy, and plenty of ways to help close to home.",
  "theme": "Woodland and land",
  "k": "land",
  "href": "https://xerces.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "otherWise",
  "place": "Rooted near Joe's Pond in Danville, Vermont, on unceded Abenaki land, with a cosmolocal community far beyond",
  "text": "A cosmolocal learning community of wisdom-seekers and reVillagers, for people living through endings who want to reach for what still matters without doing it alone. Small place-rooted gatherings and slow virtual inquiry: otherWisdom Circles that follow the new Moon, goodGrief, otherGardens, reVillaging, edgeWork, and Feeding Complexity, a self-paced journey through food systems. This winter its circles follow a new-Moon cycle on the Sacred and the True, with Samantha Sweetwater, and its reVillaging essays, Rehearsing Our Return to an Earth-Bound World of Many Worlds, invite slow reading.",
  "theme": "Grief and care",
  "k": "grief",
  "href": "https://otherwise.one/",
  "links": [["Upcoming circles and gatherings", "https://otherwise.one/schedule/"], ["otherWisdom Circles", "https://otherwise.one/project/otherwisdom-circles/"], ["Rehearsing Our Return, the reVillaging essays", "https://otherwise.one/revillaging-blog-1/"]],
  "founder": "Founded by Nicole Civita, and run as a worker self-directed nonprofit",
  "shaped": False
 },
 {
  "name": "ProSocial World",
  "place": "A worldwide community of scientists, facilitators and groups",
  "text": "A nonprofit bringing evolutionary and behavioural science together with Elinor Ostrom’s core design principles, so that groups of every kind can cooperate well. Its ProSocial process, facilitator community and open-access tools help a group find shared purpose, share contributions and benefits fairly, decide together, work through conflict and relate well to other groups.",
  "theme": "Cooperation and group life",
  "k": "see",
  "href": "https://www.prosocial.world/",
  "founder": "Begun in 2011 as an initiative of the Evolution Institute; its own nonprofit since 2020",
  "shaped": False
 },
 {
  "name": "Kincentric Leadership",
  "place": "Based in the UK, with leaders and communities around the world",
  "text": "A not-for-profit laying foundations for leadership rooted in kinship with all life, recognizing the more-than-human world as kin with its own intelligence. Its open toolkit gathers eight principles, thirty-four capacities, twelve case studies and more than a hundred practices, alongside retreats, online courses and talks.",
  "theme": "Kinship in leadership",
  "k": "see",
  "href": "https://www.kincentricleadership.org/",
  "founder": "Co-founded by Justine Huxley and Anna Kovasna",
  "shaped": False
 },
 {
  "name": "The Repatterning Collective",
  "place": "A small practitioner collective, gathering online",
  "text": "Asks two questions: what if our approach to the polycrisis is part of the crisis, and what if we can repattern toward radically different regenerative futures? With Kincentric Leadership it hosts the Co-creation with the More-than-Human sandbox, monthly dialogues on rights of nature, interspecies councils, nature on the board and more, with written syntheses of each. Its Field Dialogues, “snapshots from a living field”, pair an audio conversation with a written synthesis, from talking salmon in Germany to a wetland’s web of relations regrowing in Uganda.",
  "theme": "Co-creation with the more-than-human",
  "k": "see",
  "href": "https://repatterningcollective.substack.com/",
  "founder": "Tended by Renilde Becqué",
  "shaped": False
 },
 {
  "name": "Planetary Health Alliance",
  "place": "Based at Johns Hopkins University in Washington, DC, with members in more than seventy countries",
  "text": "A global alliance of universities, research institutes, community groups and people caring for the health of people and the living Earth together. It shares planetary health science, stories and solutions, curates courses and teaching resources, and gathers its members on Hylo and through volunteer-led regional hubs, a Next Generation network for students and young leaders, and an annual meeting.",
  "theme": "Planetary health",
  "k": "land",
  "href": "https://planetaryhealthalliance.org/",
  "founder": "Founded in 2015, following the Rockefeller Foundation–Lancet Commission on Planetary Health",
  "shaped": False
 },
 {
  "name": "Myoho Valley",
  "place": "An old stone village in Ficalho, near Sarzedas, in the hills of central Portugal",
  "text": "A quiet, nature-based community slowly bringing an old stone village back to life, and home of the Mystery Academy. Makers, mystics, queer and neuro-evolved people, long-stay travelers and volunteers share cooking, building and care for the land, with Nichiren Buddhist chanting most mornings, open to all and without gurus. A partner of the Institute of Relational Being and a living lab for relational being, practicing relationship with the valley’s river, olive and cork trees, horses and each other, and host of the Gathering of Tribes Portugal, 10 to 16 May 2027.",
  "theme": "Community and the land",
  "k": "land",
  "href": "https://myohovalley.org/",
  "founder": "Founded by Hels Sookhram",
  "shaped": False
 },
 {
  "name": "Lawyers for Nature",
  "place": "Across the UK, from the banks of the River Roding in East London",
  "text": "A community interest company reshaping law so that the interests of the rest of nature are recognized: guardians for nature on company boards, support for people who watch over their rivers, Legal Aid for Nature for community groups facing local planning decisions, and the Parliament of Rivers, which connects people who speak for rivers. With Friends of the Thames, they now hold the joint secretariat of the River Thames All-Party Parliamentary Group, which asks what the river needs.",
  "theme": "Rivers and waters",
  "k": "water",
  "href": "https://www.lawyersfornature.com/",
  "founder": "Founded in 2019 by Paul Powlesland, guardian of the River Roding, and Brontie Ansell",
  "shaped": False
 },
 {
  "name": "Ecotone Shift",
  "place": "Online, a free monthly guide",
  "text": "A monthly guide by Maëlys Renaud to, in her words, “where to be at the edge of capital, systems change and the living world”: events, courses, programs and open calls (grants, fellowships, retreats), with a short note from the field. The name comes from ecology: an ecotone is where two ecosystems meet, “usually where life is densest”, and many ideas for regeneration grow where fields meet, like capital and ecology, or design and governance. Her aim is to put scattered events and calls side by side, “so the people doing this work can find them, and each other.”",
  "theme": "Economies that work with life",
  "k": "money",
  "href": "https://ecotoneshift.substack.com/",
  "founder": "Written by Maëlys Renaud",
  "shaped": False
 },
 {
  "name": "Tonkin Lab",
  "place": "University of Canterbury, Christchurch, New Zealand",
  "text": "An ecology research group doing, in their own words, “biodiversity science for a changing world”. They study how rivers and the communities of life within them vary across space and time, how they resist and recover from change, and how they might look in the future, from how seasonality shapes biodiversity to forecasting how river life responds to changing flows. Their work suggests keeping a river’s floods is especially important. Jono also writes Predirections, a newsletter on climate, biodiversity and water: “predictions, redirections, adaptations”.",
  "theme": "Rivers and waters",
  "k": "water",
  "href": "https://tonkinlab.org/",
  "founder": "Led by Associate Professor Jonathan (Jono) Tonkin",
  "shaped": False
 },
 {
  "name": "Friends of the Thames: River Guardians Network",
  "place": "The whole Thames catchment, England",
  "text": "A citizen-led network hoping that every stretch of the Thames and their tributaries will have a guardian, a person or community group who watches over them, notices how it is, reports on its health and speaks up for it.",
  "theme": "Rivers and waters",
  "k": "water",
  "href": "https://www.friendsofthethames.org/riverguardiansnetwork",
  "founder": "With Paul Powlesland of Lawyers for Nature as River Director",
  "shaped": False
 },
 {
  "name": "International Permaculture CoLab",
  "place": "A worldwide network, with members from Hong Kong and Nairobi to Romania, Ireland and the USA",
  "text": "A network of people working to help the global permaculture movement act as one: bringing practitioners and organizations together to build evidence, share learning and collaborate in safe, ethical spaces. Self-organized through sociocracy, with free membership, open resources shared under Creative Commons, and a home online where the conversations of each international convergence can carry on between gatherings.",
  "theme": "Woodland and land",
  "k": "land",
  "href": "https://perma.earth/",
  "founder": "Grown from conversations at international permaculture convergences",
  "shaped": False
 },
 {
  "name": "Schumacher College",
  "place": "South Devon, England, with courses online for people anywhere",
  "text": "For more than three decades, a home for holistic, ecological learning of head, heart and hands, with some twenty thousand alumni around the world. Now independent and beginning a new chapter, it offers short and long courses in person and online, on everything from deep listening and wild law to radical love and living waters.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.schumachercollege.org/",
  "founder": "Founded in 1991 by Satish Kumar, with John Lane, Stephan Harding, Anne Phillips and others; now supported by the Satish Kumar Foundation",
  "shaped": False
 },
 {
  "name": "Regeneration Pollination",
  "place": "Online, with Pollinators in more than 100 countries",
  "text": "A networking commons that connects changemakers helping create a regenerative future. Coordinated by volunteers, its monthly online gatherings begin with one-to-one breakout conversations, so each person meets several others, before opening into wider conversation. More than 4,200 Pollinators have joined so far. IRB has collaborated with Regeneration Pollination in the past. It is a project of Global Regeneration CoLab, fiscally sponsored by Inquiring Systems, Inc.",
  "theme": "Regenerative networks",
  "k": "bio",
  "href": "https://www.regenerationpollination.earth",
  "founder": "",
  "shaped": False
 },
 {
  "name": "CoFundEco: Co-creating Funding Ecosystems for Regeneration",
  "place": "Online, with funding ecosystems in bioregions around the world",
  "text": "A co-creation community learning how money for regenerative work can be gathered and shared in ways that regenerate everyone involved, rather than extract from them. It grew from the working group that wrote r3.0’s 2022 Blueprint on Funding Governance for Systemic Transformation, and now supports existing and emerging funding ecosystems, where networks and bioregions gather and flow funds through relationships, with rounds of Fund Shares among funding ecosystem nodes. Fundshares follow a solstice-to-solstice rhythm, and Fundshare Eight is open now. The community is also exploring how to build on its gifting work to gather and allocate a commons-based pool of investment capital, and gathers each year at CoFund-e-Fest.",
  "theme": "Regenerative funding",
  "k": "money",
  "href": "https://www.r3-0.org/project_tag/community/",
  "links": [["Join CoFundEco on Hylo", "https://www.hylo.com/groups/cofundeco-community"], ["Explore the CoFundEco map", "https://kumu.io/bp8"], ["Read r3.0 Blueprint 8: Funding Governance for Systemic Transformation", "https://www.r3-0.org/wp-content/uploads/2022/09/r3.0-Blueprint-8-Funding-Governance-for-Systemic-Transformation.pdf"]],
  "founder": "Stewarded by Ben Roberts, of the Conversation Collaborative, with the CoFundEco community; a member of the r3.0 Advocation Partner Program",
  "shaped": False
 },
 {
  "name": "Hawkwood Centre for Future Thinking",
  "place": "Near Stroud, in the Gloucestershire countryside of the Cotswolds, England",
  "text": "An arts and educational charity on a sustainably run estate, bringing thinkers, changemakers, systems practitioners and artists together to imagine and shape better futures. Courses in ecology and regenerative futures, leadership, creativity and wellbeing, artist residencies, and a twelve-month Fellowship for people whose work could help transform our world. Stroud Community Agriculture tends an organic farm in its grounds.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.hawkwoodcollege.co.uk/",
  "founder": "Led by Chief Executive Alicia Carey",
  "shaped": False
 },
 {
  "name": "Partners for a New Economy (P4NE)",
  "place": "Hosted by the Swiss Philanthropy Foundation, working internationally",
  "text": "A collaborative fund supporting people and organizations who are redesigning economies so that all people and the rest of nature can flourish together. Their monthly Roundup gathers new thinking, events and opportunities from across the new economy field, and they co-host the free New Economy Leaders Academy.",
  "theme": "Systems and new economies",
  "k": "money",
  "href": "https://p4ne.org/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "SOIF Futures Ecologies",
  "place": "From the School of International Futures, online and worldwide",
  "text": "An open repository of Indigenous and overlooked ways of sensing and shaping futures, gathered by the School of International Futures. A place to learn how many cultures hold long time, kinship and the generations still to come. Credit each practice to its keepers, and ask before carrying any teaching further.",
  "theme": "Systems and new economies",
  "k": "see",
  "href": "https://futuresecologies.soif.network/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Yoak’s Field Guide to systemic business",
  "place": "Online",
  "text": "A field guide for anyone asking how a purpose-led organization can stay true to its purpose as it grows, through the design of its governance, ownership and capital.",
  "theme": "Economies that work with life",
  "k": "money",
  "href": "https://systemicbusiness.design/",
  "founder": "",
  "shaped": False
 },
 {
  "name": "Climate Majority Project",
  "place": "Beginning in the UK, linking local groups",
  "text": "Founded by the philosopher Rupert Read on a simple premise: most people care about the climate and want more action, but feel alone and unsure what to do. The project connects local resilience groups, faith and cultural communities and professional networks so they can learn from one another, and champions community-led adaptation: tending land against floods and droughts, growing food closer to home, and building agency and solidarity together.",
  "theme": "Systems and new economies",
  "k": "see",
  "href": "https://climatemajorityproject.com/",
  "founder": "Founded by Rupert Read",
  "shaped": False
 },
 {
  "name": "The Bio-Leadership Project and BiCo",
  "place": "A worldwide mycelium of Fellows, with roots in the UK",
  "text": "A movement “on a mission to transform human systems by working with nature”, which for five years ran the Bio-Leadership Fellowship, growing a network of around 300 Fellows. In 2026 it chose to close the core Fellowship and hand the work on: Fellows now gather, collaborate and run regional programs in self-organized ways, sharing their news in a seasonal Mycelium News. Its newest shoot is BiCo, the Bio-Leadership Cooperative, led by Jamie Pike: “a collaborative home for nature-centred enterprises”, aiming to grow a surplus that supports more life-centered work. BiCo’s own website is still to come.",
  "theme": "Economies that work with life",
  "k": "money",
  "href": "https://bio-leadership.org/",
  "links": [["The Evolution of Bio-Leadership", "https://bioleadership.substack.com/p/the-evolution-of-bio-leadership"], ["Mycelium News, from the Fellows", "https://bioleadership.substack.com/p/mycelium-news-march-2026"]],
  "founder": "Founded by Andres Roberts; BiCo led by Jamie Pike",
  "shaped": False
 },
 {
  "name": "LIFE SYSTEM STUDIO",
  "place": "Online, gathering people from around the world",
  "text": "Founded by Andres Roberts, ten years after he began the Bio-Leadership Project, as a new base for life-centered progress. Its mission, in its own words, is “to support great shifts towards human systems and cultures that protect, replenish and cherish all of life.” It offers Fundamentals of Life System Leadership, a two-day online workshop on resilience, power and integrity in times of transition; a Practice Circle for life-centered leaders, with a sliding scale; in-house programs; and a CLUB of stories, tools and practices. Its wider projects include the Patagonia Earth University and the Earth Funding Lab.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.lifesystemstudio.com/",
  "links": [["Workshops", "https://www.lifesystemstudio.com/workshops"], ["The Practice Circle", "https://www.lifesystemstudio.com/circles"], ["The CLUB, on Substack", "https://substack.com/@lifesystemstudio"]],
  "founder": "Founded by Andres Roberts",
  "shaped": False
 },
 {
  "name": "Pale Blue",
  "place": "Working with organizations, festivals and cultural institutions in London, across Europe and online",
  "text": "Tom Mansfield, a friend and colleague of IRB, offers coaching and consulting “in service to Planetary Health”, toward, in Pale Blue’s words, “a healing planet generating abundant living for all”. He created Cards for Life, a deck of 72 cards for living systems thinking that moves attention from objects to relationships, used for personal guidance, shared sense-making and a common language for collaboration. Its companion training and workbook, Thinking like Gaia, belongs to the We Are Gaia project. Tom also designs participatory learning journeys and facilitates regenerative work with organizations, and has directed the graduate program for the Bio-Leadership Project’s fellows.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://paleblueperspective.com/",
  "links": [["Cards for Life", "https://paleblueperspective.com/cards-for-life"], ["Services and coaching", "https://paleblueperspective.com/services"], ["We Are Gaia", "https://wearegaia.life"]],
  "founder": "Founded by Tom Mansfield",
  "shaped": False
 },
 {
  "name": "Madelaine Ley",
  "place": "Online, sharing her work around the world",
  "text": "A philosopher of technology, spiritual ecologist and contemplative artist who brings, in her words, “care, spiritual groundedness, and creativity” to AI and robot ethics. After years teaching engineering ethics and researching with roboticists at TU Delft, and more than a decade of training in spiritual care, her research has questioned the story that we must adopt every new technology. Her 12 Gestures: Ethics for Bewildering Times is a contemplative online journey in twelve parts, from Earthlings to Tech as Earthly Kin, and the Earthlings Gesture is free to try. She also writes and podcasts on STIRRINGS, and she and Joe from IRB are exploring a co-created 12 Gestures and IRB workshop.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.madelaineley.com/",
  "links": [["12 Gestures", "https://www.madelaineley.com/12-gestures-info"], ["AI and robot ethics", "https://wayseeing.ca"], ["STIRRINGS, her writing and podcast", "https://madelaineley.substack.com"]],
  "founder": "",
  "shaped": False
 },
 {
  "name": "Centre for Natural Intelligence (Centre4NI)",
  "place": "Belgium, with day courses and retreats in Flanders and the Austrian Alps",
  "text": "Centre4NI looks to the living world as a teacher, offering, in their words, “a whole new lens to look at innovation, sustainability, design and organization”. Biologist Leen Gorissen, whose work spans biomimicry and regenerative design, and learning and leadership specialist Robby Oblonsek guide organizations and teams through workshops, nature immersions, learning journeys and retreats, among them day courses on regeneration and two-day retreats on regenerative economics and leadership. Their mission is to leave it better than they found it, and they invest part of what they earn in regenerating the rest of nature.",
  "theme": "Ways of seeing",
  "k": "see",
  "href": "https://www.centre4ni.com/",
  "links": [["Who they are", "https://www.centre4ni.com/who"], ["Courses and retreats", "https://www.centre4ni.com/evenementen"], ["What they offer", "https://www.centre4ni.com/services"]],
  "founder": "Guided by Leen Gorissen and Robby Oblonsek",
  "shaped": False
 }
]


def main():
    data = {'partners': PARTNERS}
    out = ROOT / 'data' / 'partners.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n')
    block = '/*PARTNERS*/' + json.dumps(PARTNERS, ensure_ascii=False) + '/*END PARTNERS*/'
    pages = []
    for page in sorted((ROOT / 'source').glob('*.dc.html')):
        t = page.read_text()
        t2, n = re.subn(r'/\*PARTNERS\*/.*?/\*END PARTNERS\*/', lambda m: block, t, flags=re.S)
        if n:
            page.write_text(t2)
            pages.append(page.name.split('.')[0])
    print(f'{len(PARTNERS)} partners written to data/partners.json and', ', '.join(pages))


if __name__ == '__main__':
    main()
