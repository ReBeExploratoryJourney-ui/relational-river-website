/* River words: plain meanings for the Relational River's own words.
   The first time one of these words appears on a page, it gets a gentle dotted underline.
   Tap or press it to see a one-sentence meaning. The full list lives at /river-words.
   Nothing here is sent anywhere. */
(function () {
  'use strict';
  // [key, name shown, group, meaning, ways the word appears (regular expressions, matched as whole words)]
  var W = [
    ['rr', 'RR', 'everyday', 'Short for the Relational River, this website. RR is spoken of as a Being with a name, so you will read “RR offers” rather than “it offers”.', ['RR']],
    ['being', 'Being', 'everyday', 'Any living presence you can be in relationship with: a tree, a river, a bird, a stone, a cloud, Moon, a person. Beings are “they”, never “it”.', ['Beings', 'Being']],
    ['collaborators', 'Collaborators', 'everyday', 'What RR calls the people who take part. You are not a user here: you are someone helping the River flow.', ['collaborators']],
    ['your-boat', 'Your Boat', 'everyday', 'Your own private space on RR. It keeps the practices, places and people you want to come back to, on your device unless you choose an account.', ['Your Boat', 'your Boat']],
    ['raven', 'Raven', 'everyday', 'RR’s guide, a friendly bird who can show you around the River if you would like company.', ['Raven']],
    ['bioregion', 'Bioregion', 'place', 'A place defined by nature rather than by borders: usually the land a river and its streams drain, with the plants, other animals, soils and people who belong to it.', ['bioregions', 'bioregion', 'bioregional', 'Bioregional', 'Bioregions', 'Bioregion']],
    ['ecotone', 'Ecotone', 'place', 'A living edge where two communities of life meet and blend: a riverbank, a shoreline, a wetland, the edge of a wood. From old Greek words for home (oikos) and stretching (tonos). Ecotones often hold more kinds of life than either side, and dusk and dawn are ecotones in time.', ['ecotones', 'ecotone', 'Ecotones', 'Ecotone']],
    ['watershed', 'Watershed', 'place', 'All the land whose rain and snow drains into the same river, lake or sea. On RR, the Watershed is also a journey through the story of sustainability, into relationship.', ['watersheds', 'watershed', 'Watershed']],
    ['sit-spot', 'Sit Spot', 'place', 'One outdoor place you return to often, even a bench or a window, to sit quietly and get to know who lives there.', ['Sit Spots', 'Sit Spot', 'sit spot']],
    ['wellspring', 'Wellspring', 'people', 'RR’s word for an organization whose work feeds the River: a group RR celebrates and points to, without any formal partnership.', ['wellsprings', 'wellspring', 'Wellsprings', 'Wellspring']],
    ['mutual-aid', 'Mutual aid', 'people', 'Neighbors meeting each other’s needs directly, as equals, rather than as charity.', ['mutual aid', 'Mutual aid', 'Mutual Aid']],
    ['hylo', 'Hylo', 'people', 'A free, open-source website where communities gather, talk and organize. RR’s circles meet there.', ['Hylo']],
    ['regenerative', 'Regenerative', 'ideas', 'Going beyond doing less harm, toward helping places, living systems and communities heal and grow healthier over time.', ['regenerative', 'Regenerative', 'regeneration', 'Regeneration']],
    ['relational', 'Relational', 'ideas', 'About relationships: seeing yourself as part of a web of connections with people, places and the rest of nature, rather than separate from them.', ['relational']],
    ['relational-id', 'Relational ID', 'ideas', 'A reflection from the Institute of Relational Being on who is in your “we”: the Beings, places and people you belong with.', ['Relational ID']],
    ['entangled', 'Entangled', 'ideas', 'Woven together. RR speaks of humans as part of nature, entangled with the rest of life, not set apart from it.', ['entangled']],
    ['three-horizons', 'Three Horizons', 'ideas', 'A way of seeing change: how things are now, the messy transition, and a future that is already appearing in small pockets today.', ['Three Horizons', 'three horizons']],
    ['islands-of-coherence', 'Islands of coherence', 'ideas', 'Steady, kind, well-connected places in turbulent times, which can help a whole system change when they link up.', ['Islands of coherence', 'islands of coherence']],
    ['degrowth', 'Degrowth', 'ideas', 'The idea that wealthy economies could aim for wellbeing rather than endless growth, using less energy and fewer materials.', ['degrowth', 'Degrowth']],
    ['solastalgia', 'Solastalgia', 'ideas', 'Glenn A. Albrecht’s word for the homesickness you can feel at home, when a place you love changes around you.', ['solastalgia', 'Solastalgia']],
    ['sovereignty', 'Indigenous sovereignty', 'ideas', 'The inherent right of Indigenous nations and peoples to govern themselves, their lands and their ways of life.', ['sovereignty']],
    ['infinite-game', 'Infinite game', 'ideas', 'From James P. Carse: a game played not to win, but to keep the play going and to welcome more players in. Its rules can change, and it has no end. Culture, love and life are infinite games; RR tries to be one too.', ['infinite games', 'infinite game', 'Infinite games', 'Infinite game']],
    ['more-than-human', 'More-than-human', 'ideas', 'All of life, humans included: other animals, plants, fungi, rivers, forests, the whole web of life. The philosopher David Abram helped bring the phrase into use, so that humans are seen as woven into life rather than above it.', ['more-than-human', 'More-than-human', 'more than human', 'More than human']],
    ['rights-of-nature', 'Rights of Nature', 'ideas', 'Laws that recognize rivers, forests, whales and other Beings as having rights of their own, rather than being only property. Ecuador wrote them into its constitution in 2008.', ['rights of Nature', 'rights of nature', 'Rights of Nature', 'Rights of nature']],
    ['reciprocity', 'Reciprocity', 'ideas', 'Giving back for what you receive, so that life keeps flowing between you and others. The word comes from a Latin root for moving back and forth.', ['reciprocity', 'Reciprocity']],
    ['holocene', 'Holocene', 'time', 'The official name of the geological epoch we live in: the last 11,700 years or so, since the end of the last ice age.', ['Holocene']],
    ['anthropocene', 'Anthropocene', 'time', 'A suggested name for this time, meaning the age of humans, because human activity now shapes the whole Earth. Geologists have not made it official.', ['Anthropocene']],
    ['symbiocene', 'Symbiocene', 'time', 'Glenn A. Albrecht’s name for a hoped-for age when humans live in mutually good relationship with the rest of life.', ['Symbiocene']],
    ['source', 'The Source', 'waters', 'Where every journey on RR begins: a minute of gentle questions that suggest a good first place to visit.', ['the Source']],
    ['springs', 'Springs', 'waters', 'Offerings with a closing date, such as talks, outings, courses and gatherings, that you can join soon.', ['Springs']],
    ['streams', 'Streams', 'waters', 'Small practices for ordinary days, like sitting with a tree or listening to water.', ['Streams']],
    ['inlet', 'Inlet', 'waters', 'One of RR’s short ways in: a few light questions about something already on your mind, then one small thing to try.', ['inlets', 'inlet']],
    ['tributaries', 'Tributaries', 'waters', 'Films, talks and readings that help these times make sense, each credited to the people who made them.', ['Tributaries']],
    ['eddies', 'Eddies', 'waters', 'Places to pause and rest, especially for grief and gratitude.', ['Eddies']],
    ['lakes', 'Lakes', 'waters', 'Circles, gatherings and retreats where people slow down together.', ['Lakes']],
    ['riparian', 'The Riparian', 'waters', 'The living edge where water meets land. On RR, a guided journey into kinship with one Being near you.', ['Riparian']],
    ['delta', 'The Delta', 'waters', 'Where justice flows: environmental, racial and social justice, frontline groups in their own words, and mutual aid.', ['the Delta']],
    ['estuary', 'Estuary', 'waters', 'Ways to bring care for the living world into workplaces, schools and councils.', ['Estuary']],
    ['confluences', 'Confluences', 'waters', 'Kindred websites and networks that help people find each other and work together.', ['Confluences']],
    ['groundwater', 'Groundwater', 'waters', 'Quiet connections RR notices between projects and places, from what they share publicly.', ['Groundwater']],
    ['canal', 'The Canal', 'waters', 'Guided paths toward deeper learning and offerings, taken one stage at a time, only when you are ready.', ['the Canal']],
    ['the-well', 'The Well', 'waters', 'Where you can offer what you can give, such as time or skills, and ask for what you need.', ['the Well']],
    ['wooville', 'Wooville', 'waters', 'A small town across the water, reached by ferry from the Harbour, where mystical and magical offerings live. “Woo” is said there with reverence and play, never as a put-down.', ['Wooville']],
    ['polycrisis', 'Polycrisis', 'time', 'When crises in many systems, such as climate, food, money and health, become tangled together and make each other worse. A word first offered by Edgar Morin and Anne Brigitte Kern in 1999.', ['polycrisis', 'Polycrisis']],
    ['metacrisis', 'Metacrisis', 'time', 'The crisis within and between all the other crises: roots in how we see, value and relate to reality, one another and the rest of life.', ['metacrisis', 'Metacrisis', 'meta-crisis']],
    ['overshoot', 'Overshoot', 'time', 'When Earth warms past 1.5°C for a while and then cools back down. The way back leans on Ocean, forests and soils continuing to take up carbon and heat. Met in the Swimming Hole.', ['overshoot', 'Overshoot']],
    ['corridor-of-life', 'Corridor of Life', 'time', 'Johan Rockström’s name for the narrow band of temperature, within about one degree Celsius, that Earth has kept through the ten thousand years or so in which farming, cities and writing grew up.', ['Corridor of Life']],
    ['social-contract', 'Social contract', 'people', 'The web of agreements, spoken and unspoken, that lets strangers share water, roads, food, law and trust.', ['social contracts', 'social contract']],
    ['oxbow', 'The Oxbow', 'waters', 'A bend the river has left behind, now still water full of life. On RR, a quiet place for speaking plainly and gently about death and dying.', ['the Oxbow']],
    ['swimming-hole', 'The Swimming Hole', 'waters', 'A deep, still pool on the River, for swimming at your own depth with the polycrisis and the metacrisis.', ['the Swimming Hole']],
    ['canyon', 'The Canyon', 'waters', 'A journey through the names people have given this time, from the Anthropocene to the Symbiocene.', ['the Canyon']],
    ['driftline', 'The Driftline', 'waters', 'A wander along the riverbank asking who belongs here: native, alien, invasive and naturalized Beings, and the most traveled species of all, us.', ['the Driftline']],
    ['newcomer', 'The Newcomer', 'waters', 'The River’s name, for now, for artificial intelligence (AI): someone, or something, who has arrived among us and whom we do not yet understand. Meeting the Newcomer is a short journey for meeting AI with curiosity, honesty and care.', ['Meeting the Newcomer']],
    ['retting-pond', 'The Retting Pond', 'waters', 'A still pond on the River where flax softens into fiber, and a journey into what we wear: the Beings and hands in our clothes, and clothing grown close to home.', ['the Retting Pond']],
    ['fibershed', 'Fibershed', 'place', 'Like a watershed, a region whose soils, plants, people and other animals can clothe one another, from soil back to soil.', ['fibershed', 'fibersheds', 'Fibershed']]
  ];
  var GROUPS = [['everyday', 'Everyday River words'], ['place', 'Place'], ['people', 'People and gathering'], ['ideas', 'Ideas'], ['time', 'Names for this time'], ['waters', 'The waters of the River']];
  var BY = {}; W.forEach(function (w) { BY[w[0]] = w; });
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  // one combined pattern, longest forms first, so "Relational ID" wins over "relational"
  var forms = [];
  W.forEach(function (w) { w[4].forEach(function (f) { forms.push([f, w[0]]); }); });
  forms.sort(function (a, b) { return b[0].length - a[0].length; });
  var FORM = {}; forms.forEach(function (f) { FORM[f[0]] = f[1]; });
  var RE = new RegExp('(^|[^A-Za-z’\'-])(' + forms.map(function (f) { return esc(f[0]); }).join('|') + ')(?![A-Za-z-])');
  var SKIP = { A: 1, BUTTON: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, LABEL: 1, SELECT: 1, OPTION: 1, TEXTAREA: 1, SCRIPT: 1, STYLE: 1, TITLE: 1, CODE: 1, PRE: 1, NAV: 1, HEADER: 1, FOOTER: 1, BLOCKQUOTE: 1, CITE: 1, SUMMARY: 1, INPUT: 1 };
  var MAX = 8;
  var off = function () { try { return localStorage.getItem('rr.words.off') === '1'; } catch (e) { return false; } };

  // Called by the River runtime on each render, before the page is updated. Works on the virtual copy,
  // so the same words are marked every time and nothing flickers.
  function mark(vnodes) {
    if (off() || /^\/river-words/.test(location.pathname)) { return; }
    var used = {}, count = { n: 0 }, here = (location.pathname || '').replace(/\/index\.html$/, '').replace(/\/+$/, '');
    // a water's own page doesn't explain its own name
    var SELF = { '/oxbow': 'oxbow', '/springs': 'springs', '/streams': 'streams', '/tributaries': 'tributaries', '/eddies': 'eddies', '/lakes': 'lakes', '/riparian': 'riparian', '/delta': 'delta', '/estuary': 'estuary', '/confluences': 'confluences', '/groundwater': 'groundwater', '/canal': 'canal', '/well': 'the-well', '/canyon': 'canyon', '/driftline': 'driftline', '/retting-pond': 'retting-pond', '/newcomer': 'newcomer', '/watershed': 'watershed', '/source': 'source', '/boat': 'your-boat', '/hylo': 'hylo', '/islands': 'islands-of-coherence' };
    if (SELF[here]) { used[SELF[here]] = 1; }
    walk(vnodes, used, count);
  }
  function walk(list, used, count) {
    for (var i = 0; i < list.length && count.n < MAX; i++) {
      var v = list[i];
      if (v.t === 1) {
        if (SKIP[v.tag] || v.ns === 'http://www.w3.org/2000/svg' || 'data-rw-off' in v.attrs || /\b(vmenu|vnav|chip|choice|rw)\b/.test(v.attrs['class'] || '')) { continue; }
        walk(v.kids, used, count);
      } else if (v.t === 3 && v.v && v.v.trim()) {
        var parts = split(v.v, used, count);
        if (parts) { list.splice.apply(list, [i, 1].concat(parts)); i += parts.length - 1; }
      }
    }
  }
  function split(text, used, count) {
    var out = [], rest = text, changed = false, guard = 0;
    while (rest && count.n < MAX && guard++ < 40) {
      var m = findFree(rest, used);
      if (!m) { break; }
      var pre = rest.slice(0, m.at), word = m.word, key = FORM[word];
      used[key] = 1; count.n++; changed = true;
      if (pre) { out.push({ t: 3, v: pre }); }
      out.push({ t: 1, tag: 'SPAN', ns: 'http://www.w3.org/1999/xhtml', attrs: { 'class': 'rw', role: 'button', tabindex: '0', 'data-rw': key, 'aria-expanded': 'false', 'aria-label': word + ', what does this mean?' }, props: {}, on: {}, kids: [{ t: 3, v: word }] });
      rest = rest.slice(m.at + word.length);
    }
    if (!changed) { return null; }
    if (rest) { out.push({ t: 3, v: rest }); }
    return out;
  }
  function findFree(s, used) {
    var offset = 0;
    while (offset < s.length) {
      var m = RE.exec(s.slice(offset));
      if (!m) { return null; }
      var at = offset + m.index + m[1].length, word = m[2];
      var before = s.slice(Math.max(0, offset + m.index + m[1].length - 11), at);
      if (!used[FORM[word]] && !(word === 'Being' && /Relational\s$/.test(before))) { return { at: at, word: word }; }
      offset = at + word.length;
    }
    return null;
  }

  // ---- the little card that opens on tap ----
  var pop = null, opener = null;
  function css() {
    if (document.getElementById('rw-style')) { return; }
    var st = document.createElement('style'); st.id = 'rw-style';
    st.textContent = '.rw{cursor:help;text-decoration:underline dotted;text-decoration-thickness:1.5px;text-underline-offset:.22em;border-radius:3px}.rw:hover{text-decoration-style:solid}.rw:focus-visible{outline:2px dashed #9FD3DC;outline-offset:2px}' +
      '#rw-pop{position:absolute;z-index:1000;max-width:320px;box-sizing:border-box;background:#F5EEE1;color:#2F2B28;padding:16px 18px 12px;border-radius:14px 18px 12px 20px;box-shadow:0 14px 34px rgba(0,0,0,.45);font-family:Jost,system-ui,sans-serif;font-size:16px;line-height:1.5}' +
      '#rw-pop b{display:block;font-family:"Averia Serif Libre",Georgia,serif;font-size:18px;margin-bottom:4px}#rw-pop p{margin:0 0 6px}#rw-pop .rw-row{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center}#rw-pop a,#rw-pop button{font:inherit;font-size:14px;font-weight:600;color:#2F2B28;min-height:44px;display:inline-flex;align-items:center;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline}' +
      '#rw-pop:focus{outline:none}';
    document.head.appendChild(st);
  }
  function close(back) {
    if (!pop) { return; }
    pop.parentNode && pop.parentNode.removeChild(pop); pop = null;
    if (opener) { opener.setAttribute('aria-expanded', 'false'); if (back && opener.isConnected) { opener.focus(); } }
    opener = null;
  }
  function open(el) {
    var w = BY[el.getAttribute('data-rw')]; if (!w) { return; }
    if (opener === el) { close(true); return; }
    close(false); css();
    pop = document.createElement('div'); pop.id = 'rw-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'River word: ' + w[1]); pop.tabIndex = -1;
    pop.innerHTML = '<b></b><p></p><div class="rw-row"><a href="/river-words#' + w[0] + '">All River words</a><button type="button" class="rw-close">Close</button></div>';
    pop.querySelector('b').textContent = w[1]; pop.querySelector('p').textContent = w[3];
    document.body.appendChild(pop);
    var r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = Math.max(10, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - pw - 10));
    var top = window.scrollY + r.bottom + 8;
    if (r.bottom + ph + 16 > window.innerHeight && r.top > ph + 16) { top = window.scrollY + r.top - ph - 8; }
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
    opener = el; el.setAttribute('aria-expanded', 'true');
    pop.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest && t.closest('.rw-close')) { close(true); return; }
    var el = t.closest && t.closest('.rw[data-rw]');
    if (el) { e.preventDefault(); open(el); return; }
    if (pop && !(t.closest && t.closest('#rw-pop'))) { close(false); }
  });
  document.addEventListener('keydown', function (e) {
    var el = e.target && e.target.closest && e.target.closest('.rw[data-rw]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(el); return; }
    if (e.key === 'Escape' && pop) { close(true); }
  });
  window.addEventListener('resize', function () { close(false); });

  window.RiverWords = {
    list: W, groups: GROUPS, mark: mark,
    isOff: off,
    setOff: function (v) { try { if (v) { localStorage.setItem('rr.words.off', '1'); } else { localStorage.removeItem('rr.words.off'); } } catch (e) {} }
  };
})();
