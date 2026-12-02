/*
 * Schools of fish: RR gathers long lists of cards into small schools of kindred entries.
 *
 * Every entry is read for the words it uses about itself (its name counts most), scored against
 * each school's currents, and swims with the school it is most aligned with. Schools stay small:
 * when one grows past MAX, the entries that fit it least swim on to their next-closest school.
 * A school of one joins its next-closest school, so nobody swims alone unless nothing fits.
 * New entries sort themselves the moment they arrive, with no hand-sorting.
 *
 * RiverSchools.group(items, { text: fn(item) -> string, name: fn(item) -> string, prior: fn(item) -> [schoolId] })
 *   -> [{ id, name, line, members: [items], fish: [{ x, y, d, s, c }] }]
 */
(function () {
  'use strict';
  var MAX = 7;
  // [id, name, a line about the school, currents (word starts; a trailing $ means the whole word)]
  var SCHOOLS = [
    ['rivers', 'River guardians and the rights of Nature', 'Rivers, coasts and whales, and the people and laws that watch over them.', ['river', 'water', 'watershed', 'wetland', 'estuar', 'ocean', 'sea$', 'coast', 'whale', 'thames', 'medway', 'tributar', 'stream', 'guardian', 'law$', 'laws$', 'legal', 'lawyer', 'rights', 'court', 'personhood', 'ecocide', 'reciprocity', 'responsibilit']],
    ['justice', 'Justice and mutual aid', 'Frontline communities caring for one another and the places they live.', ['justice', 'frontline', 'mutual aid', 'solidarity', 'zero-waste', 'low-income', 'residents', 'working-class', 'pollution', 'industrial', 'marginalised']],
    ['woodland', 'Woodland, soil and seed', 'Forests, farms, soils, seeds and the small lives that hold them together.', ['woodland', 'forest', 'rainforest', 'tree', 'soil', 'seed', 'farm', 'permaculture', 'agricultur', 'garden', 'food$', 'invertebrate', 'bees$', 'butterfl', 'pollinat', 'fungi', 'fungal', 'mycorrhiz', 'native', 'restor', 'land$', 'land-based', 'village']],
    ['bioregion', 'Bioregional weavers', 'People weaving life together, one place and one bioregion at a time.', ['bioregion', 'place-based', 'regional', 'region$', 'map$', 'maps$', 'weav', 'local groups', 'transition', 'ecovillage', 'cosmolocal', 'commons']],
    ['economy', 'Economies that give back', 'Money, finance and livelihoods that regenerate rather than deplete.', ['econom', 'money', 'financ', 'capital', 'growth', 'degrowth', 'wealth', 'circulate', 'biofi', 'livelihood']],
    ['grief', 'Grief, care and endings', 'Company for hard times: grief for the world, endings, and care.', ['grief', 'griev', 'overwhelm', 'ending', 'mourn', 'heal$', 'healing', 'sanctuary', 'peer support', 'care$', 'listening', 'circle']],
    ['learning', 'Learning, art and imagination', 'Places to learn with head, heart and hands, and to imagine anew.', ['learn', 'college', 'educat', 'course', 'academy', 'school', 'fellowship', 'workshop', 'arts$', 'artist', 'imagin', 'philosoph', 'journal', 'gym', 'mystery', 'story', 'stories']],
    ['regen', 'Regenerative practice and systems change', 'Regenerative design, systems thinking and new ways of working together.', ['regenerat', 'systems', 'innovation', 'design', 'repattern', 'polycrisis', 'third horizon', 'three horizons', 'emergence', 'pioneer', 'leadership', 'cooperat', 'prosocial', 'practitioner', 'postactivism']],
    ['health', 'Health of people and planet', 'Caring for the health of people and the living Earth, together.', ['planetary health', 'health', 'wellbeing', 'well-being', 'medicin']],
    ['time', 'Deep time and future generations', 'Long views: ancestors, deep time and the generations to come.', ['deep time', 'future', 'generation', 'ancestor', 'seventh', '7th', 'walking people', 'long-term', 'kinship', 'kin$', 'kincentric']]
  ];
  var SOLO = ['solo', 'Swimming their own way', 'Entries finding their school. More kin may swim in soon.'];
  var PRIOR = { water: ['rivers'], justice: ['justice'], land: ['woodland'], bio: ['bioregion'], money: ['economy'], grief: ['grief'], see: ['learning', 'regen'] };
  var FISH = ['#E8C77A', '#9FD3DC', '#F2D3BC', '#CFE1E4', '#DCE6D2', '#E6E2F2'];
  var RX = {};
  function rx(kw) {
    if (!RX[kw]) {
      var whole = /\$$/.test(kw), k = kw.replace(/\$$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      RX[kw] = new RegExp('(^|[^a-z0-9])' + k + (whole ? '(?![a-z0-9])' : ''), 'gi');
    }
    RX[kw].lastIndex = 0; return RX[kw];
  }
  function hits(text, kws) {
    var n = 0;
    kws.forEach(function (k) { var m = String(text || '').match(rx(k)); if (m) { n += m.length; } });
    return n;
  }
  function scoreAll(item, o, defs) {
    var nm = o.name(item), tx = o.text(item), pr = o.prior ? (o.prior(item) || []) : [];
    var pri = {}; pr.forEach(function (k) { (PRIOR[k] || [k]).forEach(function (s) { pri[s] = (pri[s] || 0) + 1.5; }); });
    return defs.map(function (s) { return { id: s[0], score: hits(nm, s[3]) * 3 + hits(tx, s[3]) + (pri[s[0]] || 0) }; })
      .sort(function (a, b) { return b.score - a.score; });
  }
  // A shoal of small fish for a school: one fish per member (up to nine), placed in a loose,
  // living formation that is the same every time for the same school.
  function shoal(id, n) {
    var seed = 0; for (var i = 0; i < id.length; i++) { seed = (seed * 31 + id.charCodeAt(i)) >>> 0; }
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var out = [], k = Math.min(Math.max(n, 2), 9);
    for (var j = 0; j < k; j++) {
      var rows = k <= 4 ? 2 : 3, row = j % rows, col = Math.floor(j / rows);
      out.push({ x: Math.round(10 + col * (rows === 2 ? 26 : 30) + rnd() * 12 + row * 10), y: Math.round((rows === 2 ? 16 : 8) + row * 18 + rnd() * 6), d: (rnd() * 2.4).toFixed(2), s: (0.8 + rnd() * 0.45).toFixed(2), c: FISH[(j + col) % FISH.length] });
    }
    return out;
  }
  function group(items, o) {
    o = o || {}; o.name = o.name || function (x) { return x.name || x.title || ''; }; o.text = o.text || function (x) { return x.text || ''; };
    var defsIn = o.schools || SCHOOLS;
    var ranked = items.map(function (it, i) { return { it: it, i: i, r: scoreAll(it, o, defsIn), at: 0 }; });
    var by = {};
    function place(e) {
      while (e.at < e.r.length && e.r[e.at].score <= 0) { e.at = e.r.length; }
      var id = e.at < e.r.length ? e.r[e.at].id : 'solo'; (by[id] = by[id] || []).push(e);
    }
    ranked.forEach(place);
    // Keep schools small: the entries that fit an overfull school least swim on to their next school.
    for (var pass = 0; pass < 12; pass++) {
      var moved = false;
      Object.keys(by).forEach(function (id) {
        if (id === 'solo' || by[id].length <= MAX) { return; }
        by[id].sort(function (a, b) { return b.r[b.at].score - a.r[a.at].score || a.i - b.i; });
        by[id].splice(MAX).forEach(function (e) { e.at += 1; place(e); moved = true; });
      });
      if (!moved) { break; }
    }
    // A school of one joins its next-closest school that has room, if that school suits it nearly
    // as well. An entry that clearly belongs where it is may lead a small school of its own for now.
    Object.keys(by).forEach(function (id) {
      if (id === 'solo' || by[id].length !== 1) { return; }
      var e = by[id][0], own = e.r[e.at].score;
      for (var a = e.at + 1; a < e.r.length; a++) {
        var nid = e.r[a].id;
        if (e.r[a].score > 0 && e.r[a].score >= own * 0.6 && by[nid] && by[nid].length >= 1 && by[nid].length < MAX && nid !== id) { delete by[id]; e.at = a; by[nid].push(e); return; }
      }
    });
    var defs = defsIn.concat([SOLO]);
    return defs.filter(function (s) { return by[s[0]] && by[s[0]].length; }).map(function (s) {
      var m = by[s[0]].sort(function (a, b) { return a.i - b.i; }).map(function (e) { return e.it; });
      return { id: s[0], name: s[1], line: s[2], members: m, fish: shoal(s[0], m.length) };
    }).sort(function (a, b) { return (a.id === 'solo') - (b.id === 'solo') || b.members.length - a.members.length; });
  }
  function css() {
    if (typeof document === 'undefined' || document.getElementById('schools-css')) { return; }
    var st = document.createElement('style'); st.id = 'schools-css';
    st.textContent =
      '.schools{display:flex;flex-direction:column;gap:18px}' +
      '.schools-bar{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between}' +
      '.schools-bar p{margin:0;font-size:15px;font-style:italic;max-width:640px;line-height:1.45}' +
      '.school{border-radius:26px 32px 22px 30px;background:rgba(207,225,228,.08);border:1.5px solid rgba(207,225,228,.28);overflow:hidden;animation:school-in .7s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--si,0) * 70ms)}' +
      '.school.open{background:rgba(207,225,228,.12);border-color:rgba(232,199,122,.55)}' +
      '.school-head{all:unset;box-sizing:border-box;width:100%;display:flex;gap:18px;align-items:center;padding:16px 22px;cursor:pointer;min-height:64px;color:inherit}' +
      '.school-head:focus-visible{outline:2px dashed #E8C77A;outline-offset:-6px}' +
      '.school-head .sh-words{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0}' +
      '.school-head .sh-name{font-family:"Averia Serif Libre",Georgia,serif;font-weight:800;font-size:22px;line-height:1.15}' +
      '.school-head .sh-line{font-size:15px;line-height:1.4;opacity:.88}' +
      '.school-head .sh-who{font-size:13px;line-height:1.4;opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.school-head .sh-n{font-size:13px;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;opacity:.85}' +
      '.shoal{position:relative;width:118px;height:66px;flex:0 0 118px}' +
      '.shoal .fish{position:absolute;left:0;top:0;width:22px;height:11px;transform:translate(var(--x),var(--y)) scale(var(--s));animation:fish-swim 5.5s ease-in-out infinite;animation-delay:calc(var(--d) * -1s)}' +
      '.shoal .fish::before{content:"";position:absolute;left:0;top:0;width:17px;height:11px;background:var(--c);border-radius:60% 45% 45% 60% / 55% 50% 50% 45%}' +
      '.shoal .fish::after{content:"";position:absolute;left:15px;top:1.5px;width:0;height:0;border-top:4px solid transparent;border-bottom:4px solid transparent;border-left:7px solid var(--c);transform-origin:0 50%;animation:fish-tail .6s ease-in-out infinite alternate}' +
      '.school:hover .shoal .fish,.school-head:focus-visible .shoal .fish{animation-duration:2.6s}' +
      '.school.open .shoal .fish{animation-name:fish-gather}' +
      '.school-body{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px;padding:6px 22px 24px}' +
      '.school-body>*{animation:fish-arrive .65s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 75ms)}' +
      '@keyframes fish-swim{0%{transform:translate(var(--x),var(--y)) scale(var(--s))}25%{transform:translate(calc(var(--x) - 7px),calc(var(--y) - 3px)) scale(var(--s))}50%{transform:translate(calc(var(--x) - 2px),calc(var(--y) + 3px)) scale(var(--s))}75%{transform:translate(calc(var(--x) + 5px),calc(var(--y) - 1px)) scale(var(--s))}100%{transform:translate(var(--x),var(--y)) scale(var(--s))}}' +
      '@keyframes fish-gather{0%{transform:translate(var(--x),var(--y)) scale(var(--s))}50%{transform:translate(calc(var(--x) * .8 + 10px),calc(var(--y) * .85 + 5px)) scale(var(--s))}100%{transform:translate(var(--x),var(--y)) scale(var(--s))}}' +
      '@keyframes fish-tail{from{transform:scaleY(1)}to{transform:scaleY(.45)}}' +
      '@keyframes fish-arrive{from{opacity:0;transform:translate(-26px,14px) rotate(-1.5deg)}60%{opacity:1}to{opacity:1;transform:none}}' +
      '@keyframes school-in{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}' +
      '@media (max-width:560px){.school-head{display:grid;grid-template-columns:76px 1fr;align-items:start;padding:14px 14px;gap:4px 10px}.shoal{width:76px;flex-basis:auto;height:52px;transform:scale(.68);transform-origin:left top}.school-head .sh-n{grid-column:2;font-size:12px}.school-head .sh-name{font-size:20px}.school-head .sh-who{white-space:normal}.school-body{padding:4px 10px 16px;grid-template-columns:1fr}}' +
      '@media (prefers-reduced-motion:reduce){.school,.school-body>*,.shoal .fish,.shoal .fish::after{animation:none!important}}';
    document.head.appendChild(st);
  }
  // For a page: turn a list of cards (and the raw entries they were made from, in the same order)
  // into schools ready for the page's template. Lists of `min` or fewer stay as one plain list.
  // Which schools are open lives in the page's state, under `schoolOpen`.
  function view(page, prefix, cards, raw, opts) {
    opts = opts || {};
    if (cards.length <= (opts.min || 6)) { return null; }
    var open = (page.state && page.state.schoolOpen) || {};
    var idx = new Map(raw.map(function (r, i) { return [r, i]; }));
    return group(raw, opts).map(function (g, si) {
      var key = prefix + g.id, isOpen = !!open[key];
      var mem = g.members.map(function (r, i) { var c = cards[idx.get(r)]; c.i = i; return c; });
      var names = mem.map(function (c) { return c.name || c.title || ''; });
      return { cls: 'school' + (isOpen ? ' open' : ''), si: si, name: g.name, line: g.line, fish: g.fish,
        who: (opts.who ? opts.who(mem) + ' · ' : '') + names.slice(0, 4).join(' · ') + (names.length > 4 ? ' · and ' + (names.length - 4) + ' more' : ''),
        count: mem.length + (mem.length === 1 ? (opts.one || ' entry') : (opts.many || ' entries')), open: isOpen ? 'true' : 'false', isOpen: isOpen, members: mem,
        toggle: function () { var o = Object.assign({}, page.state.schoolOpen || {}); o[key] = !o[key]; page.setState({ schoolOpen: o }); } };
    });
  }
  css();
  var api = { group: group, view: view, shoal: shoal, SCHOOLS: SCHOOLS, MAX: MAX };
  if (typeof window !== 'undefined') { window.RiverSchools = api; }
  if (typeof module !== 'undefined') { module.exports = api; }
})();
