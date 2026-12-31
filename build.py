#!/usr/bin/env python3
"""Build the Relational River website from the design mockup pages.

Reads source/*.dc.html (exported from the clickable mockup) and writes plain
web pages into site/, which Cloudflare Pages serves as relationalriver.org.

    python3 build.py
"""
import shutil
from html import escape as html_escape
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / 'source'
# Short fingerprints for the shared scripts, so browsers fetch fresh copies whenever they change
JSV = {n: hashlib.sha1((ROOT / 'js' / (n + '.js')).read_bytes()).hexdigest()[:8] for n in ('boat-sync', 'boat-looks', 'wyrd', 'companion', 'help-near', 'river-words', 'name-links', 'offer', 'pulse', 'schools', 'season', 'quest', 'dawn-chorus', 'north', 'solstice', 'spyglass', 'river-play')}
OUT = ROOT / 'site'

# mockup file -> (output file, clean URL, page description)
PAGES = {
    'Arrival': ('index.html', '/', 'Arrive at the Relational River, a Source offered through the Institute of Relational Being.'),
    'Welcome': ('flow.html', '/flow', 'Follow the flow of the Relational River, from source to ocean.'),
    'Main': ('source.html', '/source', 'Arrive wherever you are: a few gentle questions to find your way into the River.'),
    'Boat': ('boat.html', '/boat', 'Your Boat: your own vessel on the Relational River, carrying where you began, the practices you tend and your constellation.'),
    'LocalCurrents': ('local-currents.html', '/local-currents', 'Groups and circles already tending the place you live, by bioregion.'),
    'Ocean': ('ocean.html', '/ocean', 'Place-based projects and collaborators around the world.'),
    'IntroduceBeing': ('introduce-a-being.html', '/introduce-a-being', 'A call to introduce Beings near you: open a page in ReBe for a Tree, a Spring or a Boulder who welcomes visitors, with care.'),
    'Hylo': ('hylo.html', '/hylo', 'Where Relational River circles meet and organize, on Hylo.'),
    'Waterfall': ('waterfall.html', '/waterfall', 'Offer an idea to the falls and see which streams it might feed.'),
    'Channels': ('channels.html', '/channels', 'Ways to act, from small to large.'),
    'Tributary': ('tributaries.html', '/tributaries', 'Films, talks and readings that help the moment make sense.'),
    'CapitalJourney': ('capital-journey.html', '/capital-journey', 'A journey about money as part of the living world.'),
    'Canyon': ('canyon.html', '/canyon', 'The Canyon: flow downstream through the names offered for this time, from the Holocene and the Anthropocene to the Symbiocene, with Indigenous voices first.'),
    'Watershed': ('watershed.html', '/watershed', 'The Watershed: sustainability and where it flows, from Indigenous care for land and the first foresters, through Emerson, Thoreau, Leopold, Carson and Brundtland, to holistic science, regeneration and relationship. With a one-period lesson for classes.'),
    'Driftline': ('driftline.html', '/driftline', 'The Driftline: who belongs here? A journey through native, alien, invasive and naturalized, with ecologists, poets, philosophers and Indigenous scientists, and the most traveled species of all.'),
    'Radio': ('radio.html', '/radio', 'The ‘I don’t know’ Radio Show: talk and songs with Joe Culhane of the Institute of Relational Being, broadcast live on Mixcloud and kept to listen again.'),
    'Oxbow': ('oxbow.html', '/oxbow', 'The Oxbow: a quiet bend of the River for speaking plainly and gently about death and dying, of salmon and trees, of the Beings we love, and of ourselves, with one small practice.'),
    'Newcomer': ('newcomer.html', '/newcomer', 'Meeting the Newcomer: a short journey for meeting AI with curiosity, honesty and care. What AI is made of, what we fear, what good relationship asks, and when to go outside.'),
    'RettingPond': ('retting-pond.html', '/retting-pond', 'The Retting Pond: what we wear, from soil back to soil. The Beings and hands in our clothes, fibersheds, flax and linen, and the clothing commons.'),
    'SwimmingHole': ('swimming-hole.html', '/swimming-hole', 'The Swimming Hole: swim at your own depth with the polycrisis and the metacrisis, from the edge to the oldest stones, with Indigenous voices, a place to float, and a far bank of possibility.'),
    'Wooville': ('wooville.html', '/wooville', 'Wooville: take the ferry from the Harbour to a small town of mystical and magical offerings, where Woo is said with reverence and play.'),
    'Streams': ('streams.html', '/streams', 'Small practices for ordinary days: Sit Spots, listening to water, making pictures with Beings.'),
    'Lakes': ('lakes.html', '/lakes', 'Circles, fellowships and retreats where we slow down together.'),
    'Eddies': ('eddies.html', '/eddies', 'Grief, gratitude and practices that return at turning points.'),
    'Estuary': ('estuary.html', '/estuary', 'Where personal change meets workplaces, schools and councils.'),
    'Canal': ('canal.html', '/canal', 'The Canal: paths guided by people helping to reveal potentially beneficial and regenerative ways forward, with locks you climb only when ready.'),
    'Harbour': ('harbour.html', '/harbour', 'The Harbour: Boats their owners have opened to connecting and collaborating on the Relational River, with ways to meet on Hylo.'),
    'Confluences': ('confluences.html', '/confluences', 'Confluences: kindred platforms and protocols that help people find each other and work together, and how the Relational River (RR) relates to each.'),
    'WaysIn': ('ways-in.html', '/ways-in', 'Ways into the Relational River from wherever you are: El Niño, climate feelings, the sky, your houseplants, and more.'),
    'Delta': ('delta.html', '/delta', 'The Delta: where all the waters meet. Environmental, racial and social justice, frontline wellsprings around the world, mutual aid, and ways to be in solidarity while tending your own place in the water.'),
    'Riparian': ('riparian.html', '/riparian', 'The Riparian: the living edge where water meets land, with the Kinship Current, a guided journey into kinship with a Being near you, and the Wetlands, where many lives meet.'),
    'Groundwater': ('groundwater.html', '/groundwater', 'The hidden water that connects everything: the River as a living system.'),
    'Seeing': ('ways-of-seeing.html', '/ways-of-seeing', 'Ways of seeing: short lessons on three horizons, emergence, philosophy as practice and learning on the land, with partners who live this work.'),
    'AI': ('ai.html', '/ai', 'How the Relational River (RR) uses AI: where it helps behind the scenes, where it does not, what it costs, and our commitments.'),
    'Springs': ('springs.html', '/springs', 'Springs: offerings with a closing date, bubbling up now, from cohorts and courses to gatherings you can join soon.'),
    'Islands': ('islands.html', '/islands', 'Islands of coherence: steady, well-related places in turbulent times, and how they connect into archipelagos.'),
    'Privacy': ('privacy.html', '/privacy', 'How the Relational River (RR) cares for your information: what is kept, why, for how long, and your rights under GDPR.'),
    'Well': ('well.html', '/well', 'The Well of Wonder, Wit, Wisdom and Wealth: pour in what you can offer, and draw on others to bring projects to life.'),
    'LunarPage': ('lunar-journal.html', '/lunar-journal', 'A lunar journal page to print: twenty-nine nights with Moon, with a space to sketch each night.'),
    'Scroll': ('scroll.html', '/scroll', 'You have been sent a scroll: an invitation to the Relational River, and clues to somewhere beyond its fog.'),
    'WyrdBay': ('wyrdos-bay.html', '/wyrdos-bay', 'A quiet cove beyond the fog.'),
    'BecomingQuest': ('becoming-quest.html', '/becoming-quest', 'The Becoming Quest: a Solstice quest on the Relational River. Wander seven waters with Raven, gather seeds of what you are becoming, and help the River become what it is becoming.'),
    'QuestBuilder': ('quest-builder.html', '/quest-builder', 'Set up a curated Becoming Quest for a group.'),
    'WorkWithIRB': ('work-with-irb.html', '/work-with-irb', 'Work with the Institute of Relational Being: keynotes, conference sessions, educator trainings, campus residencies, retreats, curated quests and Deep Time Walks, guided by Joe Culhane.'),
    'WatershedGuide': ('watershed-guide.html', '/watershed-guide', 'A guide for teachers and youth leaders: bringing the Watershed, the story of sustainability and where it flows, into a class, a course or a youth group.'),
    'QuestGuide': ('quest-guide.html', '/quest-guide', 'A facilitator guide for curated quests on the Relational River.'),
    'RelationalTechLab': ('relational-tech-lab.html', '/relational-tech-lab', 'A quiet preview of the Relational Eco Design Tech Lab: technology that belongs within the living world.'),
    'ThrutopiaPreview': ('thrutopia-preview.html', '/thrutopia-preview', 'A private preview of a Thrutopian quest on the Relational River.'),
    'Words': ('river-words.html', '/river-words', 'River words: plain, one-sentence meanings for the words the Relational River (RR) uses, from bioregion to wellspring to Symbiocene.'),
    'Vessel': ('vessel.html', '/vessel', 'The Lighthouse beams onto this week’s illuminated vessel: the person or organization lit up in Springs from the Relational River, with highlights and ways to engage.'),
    'Moon': ('moon.html', '/moon', 'Moon moves the waters, and we are water too: tides, turning points and Making with Moon.'),
}

INLETS = {
    'el-nino': ('El Niño has arrived. What is the weather doing where you are?', 'A few quick questions about the weather where you live, and who else is feeling it.'),
    'climate-weather': ('How’s your climate weather inside?', 'A one-minute check-in for anyone who thinks about climate change and feels… something.'),
    'whos-missing': ('Who’s missing from your street?', 'A gentle way into one of the biggest stories of our time, starting from where you live.'),
    'energy-family-tree': ('Your energy family tree', 'Where did this morning’s coffee get its power? A short journey back through the ancestors of your energy.'),
    'money-sleep': ('Where does your money sleep at night?', 'A playful look at what your money gets up to while you are not watching.'),
    'tree-vs-ai': ('Five things a tree can do that AI can’t', 'For anyone thinking about AI. A quick game, then time with a tree.'),
    'scroll-swap': ('Trade five minutes of scrolling for five minutes of clouds', 'A tiny experiment. No tricks, nothing to sign up for.'),
    'tonight-sky': ('What’s happening in your sky?', 'Meteor showers, solstices, the next full Moon: an invitation to look up.'),
    'first-rain': ('Have you smelled the first rain?', 'That smell has a name, a story, and a lot of tiny lives behind it.'),
    'what-water': ('What kind of water are you?', 'Five quick questions. Every answer is a good one.'),
    'houseplant': ('Is your houseplant judging you?', 'Probably not. But they are paying more attention than you might think.'),
    'rate-crow': ('Rate your local crow', 'Or magpie, or pigeon, or gull: the clever neighbors who are already watching you.'),
    'relational-resources': ('Does your organization have a Relational Resource Department?', 'Human Resources looks after people. Who looks after the relationships with the living world your work depends on?'),
    'naming-time': ('What would you call this time?', 'Anthropocene, Capitalocene, Symbiocene… a minute with the names for this age, then one of your own.'),
}

EXT = {}
for f in (ROOT / 'assets').iterdir():
    EXT[f.stem] = f.name

HEAD = '''<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{robots}<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://relationalriver.org{url}">
<meta property="og:site_name" content="Relational River">
<meta property="og:type" content="website">
<meta property="og:url" content="https://relationalriver.org{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{og}">
<meta name="twitter:card" content="{card}">
{jsonld}
<link rel="icon" href="/assets/e8c0fc7b44ab44f6fd08f8a17c9a0149.png">
<meta name="theme-color" content="#0E2849">
'''


NOT_FOUND = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Relational River · this way</title>
<link rel="icon" href="/assets/e8c0fc7b44ab44f6fd08f8a17c9a0149.png">
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#231C4D 0%,#0E2849 42%,#174A5B 100%);color:#EDEDED;font-family:Georgia,serif;text-align:center}a{color:#9FD3DC}</style>
</head><body><main><img src="/assets/e8c0fc7b44ab44f6fd08f8a17c9a0149.png" alt="" width="96" height="96">
<h1 style="font-weight:400">This part of the River hasn't formed yet.</h1>
<p><a href="/flow">Follow the flow</a> &nbsp;·&nbsp; <a href="/">Return to the arrival</a></p></main></body></html>
'''


REDIRECTS = {'my-river': '/boat', 'wyrd-bay': '/wyrdos-bay'}

# Places that stay out of search engines (Wyrdos Bay and other quiet or private pages). Each also gets an
# X-Robots-Tag header in HEADERS below, and none is named in robots.txt or the sitemap.
QUIET = {'/wyrdos-bay', '/wyrd-bay', '/scroll', '/thrutopia-preview', '/relational-tech-lab', '/quest-builder', '/boat', '/signature', '/my-river'}

# Search titles: plain words for what each water holds, with the River's own name kept. The page itself
# keeps its poetic heading; only the browser tab and search results read these.
SEARCH_TITLES = {
    '/': 'Relational River · a free guide to sustainability, regeneration and caring for the living world',
    '/flow': 'Welcome to the Relational River · sustainability, regeneration and ecology, from source to ocean',
    '/source': 'Where to begin with sustainability and regeneration · the Source · Relational River',
    '/watershed': 'Sustainability and regeneration, from Indigenous land care to regenerative agriculture and Doughnut Economics · the Watershed · Relational River',
    '/watershed-guide': 'A sustainability lesson for teachers: from sustainable to regenerative · the Watershed · Relational River',
    '/capital-journey': 'Regenerative economics and finance: money as part of the living world · Relational River',
    '/canal': 'Regenerative business and leadership, one lock at a time · the Canal · Relational River',
    '/well': 'Resourcing regenerative projects with money, time, skills and care · the Well · Relational River',
    '/ocean': 'Regenerative projects and organizations around the world · the Ocean · Relational River',
    '/lakes': 'Circles, fellowships and retreats for regeneration and ecological living · Relational River',
    '/springs': 'Regenerative courses, cohorts and gatherings opening soon · the Springs · Relational River',
    '/streams': 'Small daily nature practices: Sit Spots, dawn chorus, keeping cool · the Streams · Relational River',
    '/local-currents': 'Find regenerative and ecological groups near you, by bioregion · Relational River',
    '/groundwater': 'How the regenerative movement connects: a living web · Groundwater · Relational River',
    '/tributaries': 'Films, podcasts and readings on regeneration, ecology and energy · Relational River',
    '/channels': 'Ways to act for the living world, from small to large · Relational River',
    '/ways-of-seeing': 'Systems thinking, three horizons, emergence and ecological design · Ways of seeing · Relational River',
    '/islands': 'Islands of coherence: resilient, regenerative communities · Relational River',
    '/swimming-hole': 'The polycrisis, the metacrisis and the planetary boundaries · the Swimming Hole · Relational River',
    '/canyon': 'Holocene, Anthropocene, Symbiocene: naming our time · the Canyon · Relational River',
    '/driftline': 'Native, invasive or newcomer? Who belongs here, in a changing climate · the Driftline · Relational River',
    '/radio': 'Talk and songs from the Institute of Relational Being · the ‘I don’t know’ Radio Show · Relational River',
    '/oxbow': 'Death, dying and grief in the living world: salmon, nurse logs, green burial and lost species · the Oxbow · Relational River',
    '/newcomer': 'Meeting AI with curiosity and care: what AI is made of, the risks, and good relationship · Meeting the Newcomer · Relational River',
    '/retting-pond': 'Who made my clothes? Fibersheds, flax, linen and slow fashion · the Retting Pond · Relational River',
    '/riparian': 'Rights of Nature, rivers as Beings, and kinship with the living world · the Riparian · Relational River',
    '/delta': 'Environmental and climate justice, mutual aid and solidarity · the Delta · Relational River',
    '/estuary': 'Regeneration in workplaces, schools and councils · the Estuary · Relational River',
    '/eddies': 'Ecological grief, climate feelings and gratitude · the Eddies · Relational River',
    '/confluences': 'Platforms and protocols for regenerative collaboration · Confluences · Relational River',
    '/harbour': 'Meet people working for regeneration · the Harbour · Relational River',
    '/waterfall': 'Offer an idea for regeneration · the Waterfall · Relational River',
    '/ways-in': 'Ways into ecology and regeneration from wherever you are · Relational River',
    '/moon': 'Moon tonight: phases, rhythms and lunar practices · Relational River',
    '/becoming-quest': 'The Becoming Quest: a free Solstice nature quest · Relational River',
    '/work-with-irb': 'Talks and workshops on sustainability, regeneration and relational ecology · Work with IRB',
    '/introduce-a-being': 'Introduce a Being near you, in ReBe · Relational River',
    '/hylo': 'Regenerative circles gathering on Hylo · Relational River',
}

SEARCH_DESCS = {
    '/': 'A free, open guide from the Institute of Relational Being to sustainability, regeneration, regenerative agriculture and economics, ecological design and caring for the living world, at your own pace.',
    '/flow': 'Follow the Relational River from source to ocean: small nature practices, courses and circles on sustainability and regeneration, regenerative economics, ecological justice and projects around the world.',
    '/watershed': 'Sustainability and where it flows: Indigenous care for land, the first foresters, Emerson, Thoreau, Leopold, Carson and Brundtland, holistic science, regenerative agriculture, Doughnut Economics and relationship. With a free lesson for classes.',
    '/capital-journey': 'A journey into regenerative economics and finance: five shifts in how we see capital, and money as part of the living world.',
    '/ways-of-seeing': 'Short lessons on systems thinking, the three horizons, emergence, philosophy as practice and learning on the land, for ecological design and regeneration.',
}

REDIRECT = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url={url}"><link rel="canonical" href="{url}"><title>Relational River</title>
<script>location.replace("{url}" + location.hash)</script></head><body><p><a href="{url}">This part of the River has moved.</a></p></body></html>
'''


def jsonld(url, title, desc):
    import json
    irb = {'@type': 'Organization', '@id': 'https://instituteofrelationalbeing.org/#irb', 'name': 'Institute of Relational Being',
           'url': 'https://instituteofrelationalbeing.org', 'logo': 'https://relationalriver.org/assets/e8c0fc7b44ab44f6fd08f8a17c9a0149.png',
           'email': 'info@instituteofrelationalbeing.org'}
    graph = [irb, {'@type': 'WebPage', 'url': 'https://relationalriver.org' + url, 'name': title, 'description': desc,
                   'isPartOf': {'@id': 'https://relationalriver.org/#site'}, 'publisher': {'@id': irb['@id']}, 'inLanguage': 'en'}]
    if url == '/':
        graph.append({'@type': 'WebSite', '@id': 'https://relationalriver.org/#site', 'name': 'Relational River', 'alternateName': 'RR',
                      'url': 'https://relationalriver.org/', 'description': desc, 'publisher': {'@id': irb['@id']}, 'inLanguage': 'en',
                      'about': ['Sustainability', 'Regeneration', 'Regenerative agriculture', 'Regenerative economics', 'Ecological design',
                                'Rights of Nature', 'Environmental justice', 'Nature connection practices']})
    return '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': graph}).replace('</', '<\\/') + '</script>\n'


def waters_list():
    # The River's waters, each with plain words for what it holds, for readers and search engines on the first pages.
    items = ''.join('<li><a href="' + u + '">' + html_escape(t.split(' · ')[0]) + '</a></li>' for u, t in SEARCH_TITLES.items() if u not in ('/', '/flow') and u not in QUIET)
    return '<div style="color:#EDEDED;font-family:sans-serif;padding:0 24px 24px;max-width:760px"><h2>The waters of the Relational River</h2><ul>' + items + '</ul></div>'


def readable(body, title, desc, quiet):
    # The words of the page, plainly, for anyone reading without JavaScript (and for search engines that don't run it):
    # headings, paragraphs, list items and links from the page's own template, with the live bindings left out.
    from html.parser import HTMLParser
    if quiet:
        return '<p>The Relational River needs JavaScript turned on to flow.</p>'
    class P(HTMLParser):
        def __init__(self):
            super().__init__(); self.out = []; self.cur = None; self.buf = []; self.skip = 0; self.href = None; self.stack = []
        def handle_starttag(self, tag, a):
            a = dict(a)
            cls = a.get('class') or ''
            if tag in ('script', 'style', 'svg', 'sc-for', 'sc-if', 'button', 'textarea', 'select', 'nav', 'header', 'footer') or (tag == 'div' and ('vmenu' in cls or 'vgroup' in cls)):
                self.skip += 1; self.stack.append(tag); return
            if self.cur and tag in ('span', 'br', 'div', 'small', 'b', 'em', 'strong', 'i'):
                self.buf.append(' ')
            if tag in ('h1', 'h2', 'h3', 'p', 'li') and not self.skip:
                self.cur = tag; self.buf = []
            if tag == 'a' and not self.skip:
                h = a.get('href') or ''
                self.href = h if h and '{{' not in h and not h.startswith('#') and not h.startswith('javascript') else None
                if self.href and self.cur is None:
                    self.cur = 'a'; self.buf = []
        def handle_endtag(self, tag):
            if self.stack and tag == self.stack[-1]:
                self.stack.pop(); self.skip = max(0, self.skip - 1); return
            if self.cur and tag in ('span', 'div'):
                self.buf.append(' ')
            if tag == self.cur:
                t = re.sub(r'\s+([,.;:!?])', r'\1', re.sub(r'\s+', ' ', ''.join(self.buf))).strip()
                if t and '{{' not in t and len(t) > 2:
                    if self.cur == 'a':
                        self.out.append('<p><a href="' + html_escape(self.href or '') + '">' + html_escape(t) + '</a></p>')
                    else:
                        self.out.append('<' + self.cur + '>' + html_escape(t) + '</' + self.cur + '>')
                self.cur = None
        def handle_data(self, d):
            if self.cur and not self.skip:
                self.buf.append(d)
    pp = P(); pp.feed(body)
    seen, parts = set(), []
    for x in pp.out:
        if x not in seen:
            seen.add(x); parts.append(x)
    head = '' if any(x.startswith('<h1>') for x in parts) else '<h1>' + html_escape(title) + '</h1>'
    return ('<div style="color:#EDEDED;font-family:sans-serif;line-height:1.5;padding:24px;max-width:760px">' + head + '<p>' + html_escape(desc) + '</p>'
            + ''.join(parts) + '<p><em>The Relational River flows best with JavaScript turned on.</em></p></div>')


def convert(name, text, override=None):
    # Self-hosted fonts instead of Google Fonts, so no visitor data goes to Google (GDPR).
    text = re.sub(r'<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"[^>]*>\n?', '', text)
    text = re.sub(r'<link href="https://fonts\.googleapis\.com/css2[^"]*" rel="stylesheet">', '<link href="/fonts/fonts.css" rel="stylesheet">', text)
    og, card = 'https://relationalriver.org/assets/e8c0fc7b44ab44f6fd08f8a17c9a0149.png', 'summary'
    if override:
        out_file, url, desc, title, og = override
        card = 'summary_large_image'
    else:
        out_file, url, desc = PAGES[name]
        # the page's own River share card (tools/page_cards.py), when there is one
        pc = ROOT / 'og' / ('page-' + (url.strip('/') or 'home') + '.png')
        if pc.exists():
            og, card = 'https://relationalriver.org/og/' + pc.name + '?v=2', 'summary_large_image'
        title = re.search(r'<title>(.*?)</title>', text, re.S).group(1).strip()
        title = title.replace('Relational River: ', 'Relational River · ').strip()
        title = SEARCH_TITLES.get(url, title)
        desc = SEARCH_DESCS.get(url, desc)
    helmet = re.search(r'<helmet>(.*?)</helmet>', text, re.S)
    helmet_html = helmet.group(1).strip() if helmet else ''
    body = re.search(r'<x-dc>(.*?)</x-dc>', text, re.S).group(1)
    if helmet:
        body = body.replace(helmet.group(0), '')
    script = re.search(r'(<script type="text/x-dc".*?</script>)', text, re.S)
    script_html = script.group(1) if script else ''
    page = (
        '<!doctype html>\n<html lang="en">\n<head>\n'
        + HEAD.format(title=html_escape(title), desc=html_escape(desc), og=og, card=card, url=url,
                      robots='<meta name="robots" content="noindex">\n' if url in QUIET else '',
                      jsonld='' if url in QUIET else jsonld(url, title, desc))
        + helmet_html + '\n'
        + '<style>body{background:#0E2849}</style>\n'
        + '</head>\n<body>\n'
        + '<noscript>' + readable(body, title, desc, url in QUIET) + (waters_list() if url in ('/', '/flow') else '') + '</noscript>\n'
        + '<template id="rr-template">' + body + '</template>\n'
        + script_html + '\n'
        + '<script src="/js/boat-sync.js?v=' + JSV['boat-sync'] + '"></script>\n'
        + '<script src="/js/boat-looks.js?v=' + JSV['boat-looks'] + '"></script>\n'
        + '<script src="/js/wyrd.js?v=' + JSV['wyrd'] + '"></script>\n'
        + '<script src="/js/quest.js?v=' + JSV['quest'] + '"></script>\n'
        + '<script src="/js/help-near.js?v=' + JSV['help-near'] + '"></script>\n'
        + '<script src="/js/companion.js?v=' + JSV['companion'] + '"></script>\n'
        + '<script src="/js/name-links.js?v=' + JSV['name-links'] + '"></script>\n'
        + '<script src="/js/river-words.js?v=' + JSV['river-words'] + '"></script>\n'
        + '<script src="/js/offer.js?v=' + JSV['offer'] + '"></script>\n'
        + '<script src="/js/pulse.js?v=' + JSV['pulse'] + '"></script>\n'
        + '<script src="/js/schools.js?v=' + JSV['schools'] + '"></script>\n'
        + '<script src="/js/season.js?v=' + JSV['season'] + '"></script>\n'
        + '<script src="/js/dawn-chorus.js?v=' + JSV['dawn-chorus'] + '"></script>\n'
        + '<script src="/js/north.js?v=' + JSV['north'] + '"></script>\n'
        + '<script src="/js/solstice.js?v=' + JSV['solstice'] + '"></script>\n'
        + '<script src="/js/spyglass.js?v=' + JSV['spyglass'] + '"></script>\n'
        + '<script src="/js/river-play.js?v=' + JSV['river-play'] + '"></script>\n'
        + '<script src="/js/river-runtime.js?v=' + hashlib.sha1((ROOT / 'js' / 'river-runtime.js').read_bytes()).hexdigest()[:8] + '"></script>\n'
        + '</body>\n</html>\n'
    )
    # links between pages -> clean URLs
    # longest names first, so a short name is never caught inside a longer one
    for src_name in sorted(PAGES, key=len, reverse=True):
        page = page.replace(src_name + '.dc.html', PAGES[src_name][1])
    # mockup assets -> /assets/<id>.<ext>
    page = re.sub(r'/_blob/', '/assets/', page)
    for stem, fname in EXT.items():
        page = re.sub(r'(?<![0-9a-f])' + stem + r'(?![0-9a-f.])', fname, page)
    return out_file, page


HEADERS = '''/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
/murmurations/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=300
/wyrdos-bay/*
  X-Robots-Tag: noindex, nofollow, noarchive
/wyrd-bay/*
  X-Robots-Tag: noindex, nofollow, noarchive
/scroll/*
  X-Robots-Tag: noindex, nofollow, noarchive
/thrutopia-preview/*
  X-Robots-Tag: noindex, nofollow, noarchive
/relational-tech-lab/*
  X-Robots-Tag: noindex, nofollow, noarchive
/quest-builder/*
  X-Robots-Tag: noindex, nofollow, noarchive
/assets/eco-cosmic-*
  Access-Control-Allow-Origin: *
'''


def main():
    OUT.mkdir(exist_ok=True)
    # Murmurations profiles for the River, the Canal and open Springs (see tools/murmurations.py)
    import importlib.util
    spec = importlib.util.spec_from_file_location('murmurations', ROOT / 'tools' / 'murmurations.py')
    murm = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(murm)
    murm.main()
    # The spyglass's list of what can be found (see tools/spyglass.py)
    spec = importlib.util.spec_from_file_location('spyglass', ROOT / 'tools' / 'spyglass.py')
    spy = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(spy)
    spy.main(PAGES, QUIET)
    for name in PAGES:
        text = (SRC / (name + '.dc.html')).read_text()
        out_file, page = convert(name, text)
        if out_file == 'index.html':
            target = OUT / 'index.html'
        else:
            folder = OUT / out_file[:-5]
            folder.mkdir(exist_ok=True)
            target = folder / 'index.html'
        target.write_text(page)
        print('built', target.relative_to(OUT))
    # The inlets: one page, built at each inlet's own address with its own title and share card
    inlet_text = (SRC / 'Inlet.dc.html').read_text()
    for slug, (ititle, idesc) in INLETS.items():
        _, page = convert('Inlet', inlet_text, (slug + '.html', '/' + slug, idesc, ititle + ' · Relational River', 'https://relationalriver.org/og/' + slug + '.png'))
        (OUT / slug).mkdir(exist_ok=True)
        (OUT / slug / 'index.html').write_text(page)
    print('built', len(INLETS), 'inlets')
    # copy shared files
    for sub in ('assets', 'js', 'data', 'fonts', 'murmurations', 'og', 'posters'):
        dest = OUT / sub
        dest.mkdir(exist_ok=True)
        for f in (ROOT / sub).iterdir():
            if f.is_dir():
                shutil.copytree(f, dest / f.name, dirs_exist_ok=True)
            else:
                (dest / f.name).write_bytes(f.read_bytes())
    # small plain pages kept as they are (static/<name>/index.html -> /<name>)
    for folder in (ROOT / 'static').iterdir():
        if (folder / 'index.html').exists():
            (OUT / folder.name).mkdir(exist_ok=True)
            (OUT / folder.name / 'index.html').write_text((folder / 'index.html').read_text().replace('SOLSTICE_V', JSV['solstice']))
    (OUT / '404.html').write_text(NOT_FOUND)
    (OUT / '_headers').write_text(HEADERS)
    # files that must sit at the site's root (e.g. Google Search Console's verification file; keep it there)
    for f in (ROOT / 'rootfiles').iterdir():
        (OUT / f.name).write_bytes(f.read_bytes())
    # robots.txt and a sitemap, listing only pages that welcome search engines (while every page carries
    # noindex in HEAD, the sitemap stays empty; it fills by itself if that line is ever removed)
    quiet = set(re.findall(r'^/([a-z0-9-]+)/\*\n  X-Robots-Tag', HEADERS, re.M))
    urls = sorted({v[1] for v in PAGES.values()} | {'/' + k for k in INLETS} | {'/' + f.name for f in (ROOT / 'static').iterdir() if (f / 'index.html').exists()})
    def listed(u):
        f = OUT / 'index.html' if u == '/' else OUT / u.strip('/') / 'index.html'
        return f.exists() and u.strip('/').split('/')[0] not in quiet and 'name="robots" content="noindex' not in f.read_text()
    urls = [u for u in urls if listed(u)]
    (OUT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join('  <url><loc>https://relationalriver.org' + (u if u != '/' else '/') + '</loc></url>\n' for u in urls) + '</urlset>\n')
    # (the quiet places aren't named here, so robots.txt never points anyone toward them; their pages say noindex)
    # llms.txt: a plain map of the River for AI assistants and search tools that read it
    (OUT / 'llms.txt').write_text('# Relational River\n\n> ' + SEARCH_DESCS['/'] + '\n\nOffered by the Institute of Relational Being (https://instituteofrelationalbeing.org). Free, at your own pace, no account needed.\n\n## Waters\n\n'
        + ''.join('- [' + t.split(' · ')[0] + '](https://relationalriver.org' + u + ')\n' for u, t in SEARCH_TITLES.items() if u != '/' and u not in QUIET)
        + '\n## Companion app\n\n- ReBe, a portal to the present: making pictures with the Beings around you. Testing on iPhone through TestFlight: https://testflight.apple.com/join/bwKDgRyZ\n')
    (OUT / 'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: https://relationalriver.org/sitemap.xml\n')
    # old addresses that moved
    for old, new in REDIRECTS.items():
        folder = OUT / old
        folder.mkdir(exist_ok=True)
        (folder / 'index.html').write_text(REDIRECT.format(url=new))


if __name__ == '__main__':
    main()
