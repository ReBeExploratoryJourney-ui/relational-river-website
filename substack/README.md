# Springs from the Relational River: the weekly Substack note

Each Tuesday at 5:55am Pacific (so the note reaches the US that morning and Europe in the afternoon), the scheduled "gather new Springs" run also drafts this week's note as a Claude Doc for IRB to review, edit and paste into Substack. A markdown copy is saved here as `substack/YYYY-MM-DD.md`, and `substack/log.md` records which organization was illuminated each week so the spotlight keeps rotating.

Before drafting, read `substack/next-issue.md` if it exists: it holds Joe's requests for a coming issue. Follow the notes for this week, then delete those notes (or the file, once empty).

## Shape of each issue (about 600 to 900 words)

This follows Joe's published Issue 3 (https://onrelationalbeing.substack.com/p/springs-from-the-relational-river-883), the current model for every issue, as Joe edited and shaped it (Issue 2, https://onrelationalbeing.substack.com/p/springs-from-the-relational-river-fed, came before it). When Joe publishes a later issue and asks for the template to follow it, read that post and update this file. No tables anywhere (they don't paste into Substack), no emoji, no horizontal rules: headings separate the sections.

- **Title:** `Springs from the Relational River ~ Issue #N` (lower-case "from"; Issue 3's capital F was a slip).
- **Subtitle:** three short, warm sentences. The first names the week's Moon or season ("Springs flow this week with the new Moon."); the second says good offerings are close by and arriving soon; the third says more springs keep appearing along the way and wait at the Springs on the Relational River, ending with a playful wink `;)`. **Substack's limit:** the subtitle can hold no more than Issue 3's, which is 199 characters (counting spaces, punctuation and the `;)`) and about 33 words. Anything longer is cut off and can't be added back, so count the characters and stay at or under 199.
- **Header image** right under the date: a spring bubbling up in the top left, its river flowing down to the bottom right, with this week's springs as torn-paper tags in date order (date, name, host, cost). Only IRB's own badge as a logo. See "The weekly cover" below.
- **Other images and link cards.** Directly above "New in the River", place an image for the lead item (Issue 3 used a Canyon image); Claude makes it alongside the cover, saved as `substack/covers/YYYY-MM-DD-<name>.png`, in the same palette and fonts but a different composition. On its own line, put the bare address of the Illuminated organization just before the River Illumination section, of the thread's main source just before "A thread RR noticed", and of the featured new spring just before its entry: Substack turns a bare link on its own line into a preview card. Directly under the "This week's River Illumination" heading, place this week's illumination picture (see "The weekly illumination picture" below). The practice has no image.

## The weekly illumination picture

Joe asked (15 December 2026) that every issue carry a picture for the River Illumination: the Lighthouse beaming onto the illuminated vessel, and a glimpse of RR itself as a site, so readers see where the vessel lives. It is made from the real vessel page, so it always matches the week's sail.

1. After updating the vessel (`tools/lighthouse.py`), give `VESSEL` a short `cardLine`: one line in RR's voice about the organization's work, tied to the week where it fits (for example GARN: "Speaking for rivers, forests, oceans and the Beings who live in them, and, this month, for Antarctica."). Only what their own pages say.
2. Run `python3 tools/lighthouse.py && python3 build.py`, then `node substack/covers/illumination.js YYYY-MM-DD`. It photographs `site/vessel/` on a computer and a phone (hiding floating buttons), sets them beside the Lighthouse, the organization's name, the `cardLine` and relationalriver.org/vessel, and writes `substack/covers/YYYY-MM-DD-illumination.png`.
3. Look at it. The ship and the sail must be clearly visible on the laptop screen, nothing cut off at the frame's edge, and the name readable (very long names may need a smaller title in the script). Send it to Joe with the cover and put it under the Illumination heading in the Doc.

Raven, wherever Raven appears in a weekly image, is RR's own Raven: use `substack/covers/raven-perched.svg` (the guide Raven's perched pose, traced from Joe's own photograph of Raven in December 2026; the source files and the script that made the guide Raven are in `docs/raven/`), never a newly drawn bird. Joe asked (22 December 2026) that Raven always face the image's main Being (Earth, Moon, a tree, the week's feature): the guide Raven faces right as drawn, so mirror the picture (for example `transform="translate(…) scale(-1,1)"` on the `<image>`) when the main Being is to Raven's left.

## The weekly cover

Joe wants every cover to feel like part of one family, yet different enough each week to have its own feel and never be mistaken for last week's. Each cover is a small HTML page saved as `substack/covers/YYYY-MM-DD.html` and rendered to `substack/covers/YYYY-MM-DD.png` (1456 × 816, at 2× scale) with `node substack/covers/render.js <absolute path to html> <absolute path to png> 2`. Start from the most recent cover and change it; don't copy it unchanged.

**Keep the same every week (the family likeness):**
- A spring bubbling up in the top left, and the river flowing from it to the bottom right.
- This week's springs as cream torn-paper tags in date order (date, name, host, a cost chip), slightly tilted, sitting along the river.
- RR's palette (night indigo, river teal, cream paper, gold kicker, earthy browns and greens) and fonts (Averia Serif Libre for titles, Jost for small text).
- The title "Springs from the Relational River", the kicker "Issue #N · date", and a short italic line naming the week's theme.
- IRB's badge (bottom left) with relationalriver.org/springs, and no other logos.
- **Moon, always, in the phase they are in that week**, and named when it's a new or full Moon, or an eclipse (for example "New Moon, 8–9 December"). Check the phase on a moon-phase site such as moongiant.com. Weave a new or full Moon into the note too: the greeting, the practice or the closing.

**Change every week (so each cover has its own feel):**
- The landscape the river runs through, drawn from the week's theme or the lead item: a canyon, a forest, a delta, a city with street trees, mountains, a coastline, wetland, desert after rain.
- The time of day and sky: dusk, deep night, first light, a stormy sky, mist. Let the season show in the north or the south.
- The river's path (sweeping S-curves, braids, waterfalls, a wide delta) and how the tags are arranged along it.
- One small feature Being from that week's note, such as squash bees, a raven, a fungus, a whale or a tree.
- Accent colors within the palette: a dawn peach one week, a moss green or a storm violet another.

Before finishing, look at this week's cover next to last week's. If they could be mistaken for each other, change the landscape or the sky until they can't.

| Date | Issue | Landscape and sky | Moon | Feature |
| --- | --- | --- | --- | --- |
| 2026-12-08 | 3 | Layered canyon walls opening onto green hills, a starry pre-dawn sky with peach first light | New Moon (dark disc, faint rim) | The Canyon |
| 2026-12-15 | 4 | Antarctica in December's midnight sun: snowfields with no trees, an S-curving river meeting an icy sea with floes, a low sun glowing behind ice peaks under a clear blue sky (no stars, no aurora: the far south has no dark nights in December) | Waxing by day, near first quarter, lit on the left as seen from the south | Whales (a spout and a fluke), for Antarctica's case |
| 2026-12-22 | 5 | A frosty northern woodland on the night after the Solstice: bare trees on layered hills, a long meander to a still lake, a starry indigo sky with a faint peach glow of returning light low in the east | Waxing gibbous, a day from full (Full Moon 23–24 December), lit on the right, with a moon-glade on the lake | RR's Raven perched on an old oak by the lake |
| 2026-12-29 | 6 | Flax fields at first light: misty rolling hills, a peach dawn band under a fading starry indigo sky, a braided river meeting a round retting pond with flax sheaves soaking | Last quarter (30 December), high in the morning sky, lit on the left | Tall blue-flowered flax in the foreground, for the Retting Pond and Liflad |

(This small log helps the next cover differ; it lives here for Claude, not in the Substack note.)

**Welcoming readers from outside this world.** Many readers are new to these ideas (Joe's own mom read Issue 2 and found some of it over her head). So, in every issue:

- Open the greeting with one plain line for first-time readers, such as: "New here? The Relational River (RR) is a free website with small, gentle ways to notice and care for the living world around you, and to meet the people already tending it." Link relationalriver.org.
- The first time a specialist word appears (bioregion, watershed, wellspring, regenerative, mutual aid, degrowth, Anthropocene, Symbiocene, Sit Spot and the like), add a short plain meaning in brackets or a dash, once per issue. Use the meanings in `js/river-words.js`, which are also shown at relationalriver.org/river-words.
- In each spring, say plainly what it is (a talk, a walk, a course, a circle, a retreat) near the start, before any poetic description.
- Before finishing, reread the whole note as someone with no background in ecology, philosophy or activism would. Prefer everyday words, one idea per sentence, and no unexplained names or acronyms. Poetry and River language are welcome once the plain meaning is clear.

Then these sections, in this order and with these headings:

1. **Good present to you, being of the human variety.** (a heading) – three short paragraphs. First, the plain "New here?" line (above). Second, "Welcome to this week's note from the Institute of Relational Being.", then the season in both hemispheres, Moon (for a new or full Moon, the exact time in Pacific and in UK and Ireland time, what you will see in the sky, and a small invitation, such as planting one intention), and the week's theme, ideally tied to Moon. Third, a line beginning "The Relational River is but one free offering…": a gentle way back into relationship with the Beings around you, wherever you are and whatever your days hold, ending "These Springs are some of the many ways in." Weave in "All our ancestors once lived in close relationship with the land and ecology they were a part of" only where it fits naturally.
2. **Springs bubbling up** – the italic label `*Closing soonest:*`, then the open springs closing soonest (up to 6). Leave out any spring that happens or closes on the day the note goes out, since readers will meet it too late. Each spring is one paragraph starting with a tilde, not a bullet: `~ **[Title](link)**, with/from host. Day date, time (other time zones in brackets), online or place. Cost. Join by date.` Every element stays in the one paragraph (no line breaks). Then the italic label `*New this week:*` and newly added springs in the same tilde style but as a sentence or two of fuller prose (date ranges, places), without a "Join by". End with `See every spring, with how long is left to join, at relationalriver.org/springs.` (linked).
3. **This week's River Illumination ~ <Organization>** – one like-hearted organization celebrated, chosen from tools/partners.py (or a host of this week's springs), not repeated within the last 8 weeks. Their own words where possible, linked to their site, credited by name, with one or two gentle starting points and links to where they live in RR.
4. **A thread RR noticed** – one connection from tools/threads.py, in a few sentences, linking to RR's Groundwater (https://relationalriver.org/groundwater).
5. **A small practice for the week** – one practice anyone can do anywhere, from the Streams, Eddies or Moon pages, matched to the season or Moon where possible. Followed by a small practice card image.
6. **New in the River** – the lead item first, as its own paragraph opening with a few bold words and no tilde ("**The Canyon.** …"), with its image above the heading; then up to three tilde-led lines, each opening with a few bold words, on what else changed in RR this week.
7. **Flow with us** – four tilde-led lines with bold lead-ins: `~ **Wander the River:**` begin at relationalriver.org, where Raven will happily show you around; `~ **Know of a spring?**` share it with RR at relationalriver.org/springs (the Share a spring button sends it straight to IRB); `~ **Meet fellow collaborators**` in IRB's group on Hylo (https://www.hylo.com/groups/institute-of-relational-being); `~ **Share this note**` with someone looking for a way in, with a playful closing line and `; )`.
8. **Closing, in Joe's voice** – no heading. One paragraph of about seven sentences, written as Joe in the first person, beginning `And to you, dear being of the human variety reading this, I thank you kindly and wish you well`: through a confusing, challenging time; life as a great mystery; RR as an invitation to collaborate with and support the many forms of goodness already alive in the world; noticing the Beings near you (a street tree, birdsong, Moon in this week's phase); stepping away from the screen when you can to meet the Beings and communities of your own bioregion; remembering that you belong among them; ending with a blessing such as "may you be kind, to them and to yourself."
9. **Sign-off:** `With care, curiosity, love and wonder, from Joe and the Institute of Relational Being.`

Links to RR pages use the page's proper name as the link text ("RR's Tributaries", "in the Eddies", "Streams"); the home page and springs page are linked by their bare address (relationalriver.org/springs); calls to action use the page title ("Try Where does your money sleep?").

## Voice

Warm, unhurried, plain English, no hype. Write in American English spelling and conventions (organization, honor, center, program, toward), as IRB is based in the US; keep organizations' own names and quoted words as they spell them (Hawkwood Centre for Future Thinking, the Burren Programme). Avoid words that assume a reader can walk or stand (prefer wander, flow, moment by moment); program names like Deep Time Walk stay. Beings are they/them. "Moon", not "the moon".

- Write about a Being the way you'd write about a person by name: use the name (Water, Moon, Raven, the river, the tree) wherever a pronoun would read awkwardly, and keep they/them/their only where the sentence reads clearly. For example: "Notice Water's stillness and the light inside", "Pour a glass of Water and hold the glass with both hands", "note where Moon is and Moon's shape".

- The Relational River is a Being with a name: introduce "the Relational River (RR)" once, then say "RR" where RR acts or holds something ("RR noticed", "RR's Springs"), never "it". Keep "the River" in poetic or journey phrases ("wander the River"). Only Raven says "I"; RR never speaks in the first person. The one exception is the closing paragraph, which is Joe speaking as himself. Prefer verbs: RR gathers, flows, offers, invites.
- Joe Culhane is the co-founder of the Institute of Relational Being (co-created with many Beings), never "founder".
- Address readers as "you/your". Call people who take part "collaborators", never "users".
- Use entangled language: humans are part of nature ("the rest of nature", "other animals"); avoid framing living Beings as resources.
- Write with care for people who may be struggling deeply (debt, no savings, no health care, no home, several jobs). Don't assume a home, savings, spare time or a garden; offer practices anyone can do anywhere.
- Organizations are "wellsprings", not partners, unless there is an official partnership (Myoho Valley is a partner).
- Never imply anyone knows the way forward; RR helps reveal potentially beneficial and regenerative ways forward, navigating mystery with curiosity.
- Wherever the Deep Time Walk is mentioned, lead with the Deep Time Walk website and how to find a walk near you, then add that people on the West Coast or in the continental US can invite Joe to lead one.
- Never use the phrase "Earth is every human's first home". Don't write "we are all Indigenous" or "native to Earth". Indigenous voices are honored and illuminated wherever possible, in their own words and linked to their own sites. Every organization is credited and linked.

## Joe's own edits, to carry into every draft

Joe edits each draft before publishing. From Issues #4 and #5 as published (read 29 December 2026), draft in these ways from the start:

- **The greeting.** The second paragraph opens "And welcome to this week's note from the Institute of Relational Being." and speaks from where Joe is ("Here in the north…", then the south). The week's theme arrives as "This week our invitation is…". The third paragraph is "This Relational River (RR) is still a rather fresh and free offering…", then "It is a gentle way back into relationship…", then "These Springs are some of the many ways in."
- **"~" in place of a colon** in headings ("A Moon Quest ~ one Full Moon to the next") and where a sentence opens into a list ("notice the Beings near you ~ the street tree…"). No em dashes.
- **Italic lead-ins, not bold,** for "~" items in "New in the River", "Flow with us" and dated lists such as Moon phases (*Full Moon, 23–24 December: harvest and release.*). Bold stays for the linked name of each spring, and for the lead-in of the thread and the practice.
- **Flow with us:** "*Know of a spring?* Share it with RR at relationalriver.org/springs, the Share a spring button…" and "*Share this Springs from the River* with someone looking for a way in."
- **The Illumination's last line** names the vessel: "Visit this week's illuminated vessel, Hylo, on the River map at…".
- **The closing** begins "And now, this transmission shall come to a close. Thank you, dear being of the human variety reading this, I truly thank you kindly and wish you well…" and ends "And may you be kind, to them and to yourself."
- **The sign-off** is two lines: "With care, curiosity, love and wonder," then "~ Joe and the Institute of Relational Being".
- **Joe's voice** is warm and a little playful: "we at IRB are stoked…", "And I will be questing along with you (Joe from IRB).", an occasional ";)". Leave room for these; don't manufacture them.
- Issues #4 and #5 were published in British spelling. Since 23 December 2026 everything is American English.

