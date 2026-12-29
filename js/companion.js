/*
 * Your Boat, traveling with you.
 *
 * A small companion in the corner of each water: your own Boat (its look and keepsakes),
 * where you are on the River, and a short menu for the way back to your Boat or the whole
 * River. If you have no Boat, a soft outline offers to build one, and never insists.
 * It can be tucked away at any time.
 */
(function () {
  'use strict';
  var SKIP = { '/': 1, '/boat': 1, '/scroll': 1, '/lunar-journal': 1 };
  var WHERE = {
    '/flow': 'on the whole River', '/source': 'at the Source', '/springs': 'at the Springs', '/streams': 'in the Streams',
    '/tributaries': 'in the Tributaries', '/eddies': 'in the Eddies', '/lakes': 'on the Lakes', '/islands': 'by the Islands of coherence',
    '/waterfall': 'at the Waterfall', '/local-currents': 'in the Local currents', '/channels': 'in the Channels', '/estuary': 'in the Estuary',
    '/confluences': 'at the Confluences', '/capital-journey': 'on the Capital journey', '/canyon': 'down the Canyon', '/watershed': 'in the Watershed', '/driftline': 'along the Driftline', '/retting-pond': 'by the Retting Pond', '/newcomer': 'meeting the Newcomer', '/oxbow': 'beside the Oxbow', '/radio': 'listening to the ‘I don’t know’ Radio Show', '/swimming-hole': 'in the Swimming Hole', '/wooville': 'over in Wooville', '/ocean': 'out on the Ocean', '/groundwater': 'over the Groundwater',
    '/well': 'at the Well', '/moon': 'under Moon', '/harbour': 'in the Harbour', '/canal': 'on the Canal', '/ways-of-seeing': 'among the Ways of seeing',
    '/hylo': 'gathering on Hylo', '/ai': 'reading how the River uses AI', '/privacy': 'reading the privacy promise', '/wyrdos-bay': 'in Wyrdos Bay', '/riparian': 'along the Riparian', '/delta': 'in the Delta'
  };
  // Each water's place on the whole River's map (as % of the map), so you can always see where you are.
  var NODE = {
    '/source': ['Source', 50, 4], '/springs': ['Springs', 63, 13], '/streams': ['Streams', 37, 25], '/riparian': ['The Riparian', 47, 35],
    '/tributaries': ['Tributaries', 69, 41], '/eddies': ['Eddies', 20, 44], '/lakes': ['Lakes', 41, 59], '/islands': ['Islands of coherence', 65, 47],
    '/waterfall': ['Waterfall', 36, 70], '/local-currents': ['Local currents', 83, 57], '/channels': ['Channels', 69, 64], '/estuary': ['Estuary', 64, 75], '/delta': ['The Delta', 62, 86],
    '/confluences': ['Confluences', 86, 70], '/harbour': ['The Harbour', 77, 84], '/ocean': ['Ocean', 50, 93], '/groundwater': ['Groundwater', 13, 80], '/well': ['The Well', 28, 88], '/moon': ['Moon', 92, 16], '/canyon': ['The Canyon', 16, 27], '/watershed': ['The Watershed', 82, 30], '/driftline': ['The Driftline', 8, 58], '/retting-pond': ['The Retting Pond', 90, 42], '/newcomer': ['The Newcomer', 24, 54], '/oxbow': ['The Oxbow', 9, 40], '/swimming-hole': ['The Swimming Hole', 29, 37]
  };
  var FLOW = 'M500 70 Q497 105 489 122 Q481 139 470 155 Q459 171 451 189 Q444 206 443 224 Q443 242 452 257 Q460 273 475 285 Q489 297 506 307 Q522 316 540 324 Q557 332 570 345 Q583 359 588 376 Q592 393 586 411 Q580 429 567 440 Q554 451 537 461 Q520 470 502 478 Q484 485 468 493 Q452 500 438 512 Q424 525 418 541 Q412 558 412 577 Q413 595 420 612 Q428 628 440 641 Q452 653 468 663 Q484 673 502 679 Q520 685 537 691 Q555 697 571 709 Q587 720 597 734 Q607 748 607 767 Q608 786 598 802 Q589 817 576 831 Q563 845 549 859 Q536 872 530 889 Q523 906 522 920 L520 934';
  var HKEY = 'rr.here', TKEY = 'rr.companion.tucked';
  // The order the River flows in, from the Source to Moon.
  var ORDER = ['/source', '/springs', '/streams', '/riparian', '/tributaries', '/canyon', '/watershed', '/driftline', '/retting-pond', '/newcomer', '/swimming-hole', '/eddies', '/lakes', '/islands', '/waterfall', '/local-currents', '/channels', '/estuary', '/delta', '/confluences', '/harbour', '/ocean', '/groundwater', '/well', '/moon'];
  window.RiverMap = { NODE: NODE, ORDER: ORDER };
  // Where each kind of keeping lives in your Boat.
  var SHELF = { tending: ['among the practices you are tending', 'tending'], gathered: ['among what you have gathered', 'gathered'], kinship: ['among your kin', 'kinship'], constellation: ['in your constellation', 'constellation'], offerings: ['among your offerings to the Well', 'offerings'], began: ['with your beginnings at the Source', 'began'] };
  // On the inlets the Boat waits as a small icon in the corner, so it never sits over the questions.
  var INLET = { '/el-nino': 1, '/climate-weather': 1, '/whos-missing': 1, '/energy-family-tree': 1, '/money-sleep': 1, '/tree-vs-ai': 1, '/scroll-swap': 1, '/tonight-sky': 1, '/first-rain': 1, '/what-water': 1, '/houseplant': 1, '/rate-crow': 1, '/relational-resources': 1, '/naming-time': 1 };
  function here() { return (location.pathname || '').replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/'; }
  // ---- The trail: the last few places you have been on the River, so there is always a way back ----
  // Kept on this device only (localStorage), so it survives the River opening in a new tab.
  var TRAIL = 'rr.trail', RESTORE = 'rr.trail.restore', NOTRAIL = { '/': 1, '/boat': 1 };
  function trailRead() { try { var t = JSON.parse(localStorage.getItem(TRAIL) || '[]'); return Array.isArray(t) ? t : []; } catch (e) { return []; } }
  function trailWrite(t) { try { localStorage.setItem(TRAIL, JSON.stringify(t.slice(-8))); } catch (e) {} }
  function placeName() {
    var n = NODE[here()]; if (n) { return n[0]; }
    var t = String(document.title || '').replace(/\s*·\s*Relational River\s*$/, '').replace(/^\s*Relational River\s*·\s*/, '');
    t = t.split(/[.?!]/)[0]; t = t.charAt(0).toUpperCase() + t.slice(1);
    return t.length > 42 ? t.slice(0, 40) + '…' : (t || 'where you were');
  }
  function trailMark(href, name) {
    if (NOTRAIL[here()]) { return; }
    var t = trailRead(), top = t[t.length - 1], e = { path: here(), href: href || (location.pathname + location.search + location.hash), n: name || (top && top.path === here() && top.n) || placeName(), y: 0, at: Date.now() };
    if (top && top.path === here()) { e.y = href ? top.y : 0; t[t.length - 1] = e; } else { t.push(e); }
    trailWrite(t);
  }
  function trailPrev() {
    var t = trailRead(), cur = here();
    for (var i = t.length - 1; i >= 0; i--) { var e = t[i]; if (e && e.path !== cur && !NOTRAIL[e.path] && Date.now() - (e.at || 0) < 12 * 3600 * 1000) { return e; } }
    return null;
  }
  function trailGo(e) { try { localStorage.setItem(RESTORE, JSON.stringify({ path: e.path, y: e.y || 0, at: Date.now() })); } catch (x) {} }
  window.RiverTrail = { mark: trailMark, prev: trailPrev, go: trailGo };
  if (!NOTRAIL[here()]) {
    trailMark(null, null);
    // Remember how far down the page you were, so coming back brings you to the same place.
    var saveY = function () { var t = trailRead(), top = t[t.length - 1]; if (top && top.path === here()) { top.y = Math.round(window.scrollY || 0); trailWrite(t); } };
    window.addEventListener('pagehide', saveY); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { saveY(); } });
    document.addEventListener('click', function (ev) { var a = ev.target && ev.target.closest && ev.target.closest('a[href]'); if (a) { saveY(); } }, true);
    try { var rs = JSON.parse(localStorage.getItem(RESTORE) || 'null'); if (rs && rs.path === here() && Date.now() - rs.at < 10 * 60 * 1000) { localStorage.removeItem(RESTORE); if (rs.y > 0) { [700, 1600].forEach(function (ms) { setTimeout(function () { try { window.scrollTo(0, rs.y); } catch (x) {} }, ms); }); } } } catch (e) {}
  }
  if (SKIP[here()]) { return; }
  function boat() { try { var b = JSON.parse(localStorage.getItem('rr.boat.v1') || 'null'); return b && b.v === 1 ? b : null; } catch (e) { return null; } }
  function tucked() { try { return localStorage.getItem(TKEY) === '1'; } catch (e) { return false; } }
  function setTucked(v) { try { if (v) { localStorage.setItem(TKEY, '1'); } else { localStorage.removeItem(TKEY); } } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var css = '' +
    '.rc{position:fixed;right:16px;bottom:16px;z-index:50;font-family:Jost,sans-serif;display:flex;flex-direction:column;align-items:flex-end;gap:10px;transition:opacity .4s ease}' +
    '.rc.rc-hide{opacity:0;pointer-events:none}' +
    '.rc-boat{display:flex;align-items:center;gap:8px;min-height:52px;padding:4px 16px 4px 6px;background:rgba(14,30,58,.9);color:#EFE6D2;border:1.5px solid rgba(159,211,220,.55);border-radius:28px 34px 26px 36px;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.35);text-align:left}' +
    '.rc-boat:hover{border-color:#9FD3DC}' +
    '.rc-boat:focus-visible,.rc-menu a:focus-visible,.rc-menu button:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}' +
    '.rc-art{width:64px;height:46px;display:block;flex:0 0 64px;border-radius:50%;background:radial-gradient(ellipse at 50% 58%,rgba(239,230,210,.3),rgba(239,230,210,0) 70%)}' +
    '.rc-art svg{display:block;width:100%;height:100%;overflow:visible}' +
    '@keyframes rcbob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-2px) rotate(-1.5deg)}}' +
    '.rc-art svg{animation:rcbob 4.2s ease-in-out infinite}' +
    '.rc-ghost .rc-art{opacity:.55}' +
    '.rc-label{display:flex;flex-direction:column;line-height:1.2;max-width:170px}' +
    '.rc-label b{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.rc-label i{font-size:12px;color:#C9D6E0}' +
    '.rc.rc-tucked .rc-boat{padding:4px;border-radius:50% 46% 52% 48%}' +
    '.rc.rc-tucked .rc-label{display:none}' +
    '.rc.rc-tucked .rc-art{width:44px;height:34px;flex-basis:44px}' +
    '@keyframes rcpulse{0%{box-shadow:0 0 0 0 rgba(232,199,122,.7)}100%{box-shadow:0 0 0 18px rgba(232,199,122,0)}}' +
    '.rc-pulse .rc-boat{animation:rcpulse 1.2s ease-out 2}' +
    '.rc-menu{width:min(290px,calc(100vw - 32px));background:#FBF7EF;color:#2F2B28;border-radius:18px 24px 16px 22px;padding:14px 14px 10px;box-shadow:0 18px 40px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:2px}' +
    '.rc-menu[hidden]{display:none}' +
    '.rc-menu p{margin:0 6px 8px;font-size:14px;line-height:1.45;font-style:italic;color:#4A433D}' +
    '.rc-menu a,.rc-menu button{display:flex;align-items:center;min-height:44px;padding:0 10px;border-radius:10px;font-family:Jost,sans-serif;font-size:16px;color:#2F2B28;text-decoration:none;background:none;border:none;cursor:pointer;text-align:left;width:100%;box-sizing:border-box}' +
    '.rc-menu a:hover,.rc-menu button:hover{background:#EFE6D2}' +
    '.rc-menu a b{font-weight:600}' +
    '.rc-menu .rc-quiet{font-size:14px;color:#5A524B;text-decoration:underline}' +
    '@media (max-width:520px){.rc{right:10px;bottom:10px}.rc-label{max-width:132px}.rc-label b{font-size:13px}.rc-art{width:52px;height:38px;flex-basis:52px}}' +
    '.rc-menu a.rc-mini{display:block;min-height:0;margin:2px 4px 6px;border-radius:14px 18px 12px 16px;background:#14284A;padding:6px 10px 4px}' +
    '.rc-menu a.rc-mini:hover{background:#1B3560}' +
    '.rc-mini svg{display:block;width:100%;height:auto;max-height:200px}' +
    '.rc-mini span{display:block;font-size:14px;color:#EFE6D2;text-align:center;padding:4px 0 2px}' +
    '.rc-moor{position:absolute;z-index:3;width:56px;height:44px;transform:translate(-50%,0);display:block;border-radius:12px}' +
    '.rc-moor img{display:block;width:100%;height:100%}' +
    '.rc-moor:focus-visible{outline:2px solid #E8C77A;outline-offset:3px}' +
    '.rc-moor i{opacity:0;pointer-events:none;transition:opacity .2s}.rc-moor:hover i,.rc-moor:focus-visible i{opacity:1}' +
    '.rc-moor i{position:absolute;left:50%;top:-24px;z-index:4;transform:translateX(-50%);white-space:nowrap;font-family:Jost,sans-serif;font-size:12px;font-style:italic;color:#EFE6D2;background:rgba(14,30,58,.82);padding:2px 8px;border-radius:10px}' +
    '.rc.rc-tucked .rc-boat{min-width:52px;min-height:52px;justify-content:center}' +
    '.rc-kept{position:relative;width:min(300px,calc(100vw - 32px));background:#FBF7EF;color:#2F2B28;border-radius:16px 22px 14px 20px;padding:12px 40px 10px 14px;box-shadow:0 14px 32px rgba(0,0,0,.4);font-size:15px;line-height:1.45}' +
    '.rc-kept[hidden]{display:none}' +
    '.rc-kept p{margin:0 0 4px}' +
    '.rc-kept a{display:inline-flex;align-items:center;min-height:44px;color:#2F2B28;font-weight:600}' +
    '.rc-kept button{position:absolute;top:4px;right:4px;width:44px;height:44px;border:none;background:none;font-size:22px;color:#5A524B;cursor:pointer}' +
    '.rc-flow{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:stretch;max-width:1100px;margin:28px auto 8px;padding:0 20px;font-family:Jost,sans-serif;box-sizing:border-box;width:100%}' +
    '.rc-flow a{display:flex;flex-direction:column;justify-content:center;min-height:56px;padding:10px 16px;background:rgba(14,30,58,.88);color:#EFE6D2;text-decoration:none;border:1.5px solid rgba(159,211,220,.55);border-radius:22px 28px 20px 26px}' +
    '.rc-flow a:hover{border-color:#9FD3DC}' +
    '.rc-flow a:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}' +
    '.rc-flow i{font-size:13px;font-style:normal;letter-spacing:.06em;text-transform:uppercase;color:#C9D6E0}' +
    '.rc-flow b{font-size:17px;font-weight:600}' +
    '.rc-flow .rc-up i:before{content:"↑ "}.rc-flow .rc-down{text-align:right}.rc-flow .rc-down i:after{content:" ↓"}' +
    '.rc-flow .rc-whole{justify-content:center;text-align:center;font-size:15px;background:transparent;color:inherit;border-style:dashed}' +
    '@media (max-width:620px){.rc-flow{grid-template-columns:1fr 1fr}.rc-flow .rc-whole{grid-column:1 / -1;grid-row:2}}' +
    '@media print{.rc{display:none}}' +
    '@media (prefers-reduced-motion: reduce){.rc-art svg,.rc-pulse .rc-boat{animation:none}.rc{transition:none}}';

  var root, btn, menu, open = false, snap = {};
  function art(b) {
    var L = window.RiverBoatLooks;
    if (!L) { return ''; }
    return b ? L.svg(L.lookOf(b), L.keepsakesFor(b)) : L.svg('river', []);
  }
  function render() {
    var b = boat(), where = WHERE[here()] || 'on the River', name = b ? (b.name || 'Your Boat') : 'Build your Boat';
    root.className = 'rc' + (b ? '' : ' rc-ghost') + (tucked() || INLET[here()] ? ' rc-tucked' : '') + (root.className.indexOf('rc-pulse') >= 0 ? ' rc-pulse' : '') + (root.className.indexOf('rc-hide') >= 0 ? ' rc-hide' : '');
    btn.innerHTML = '<span class="rc-art">' + art(b) + '</span><span class="rc-label"><b>' + esc(name) + '</b><i>' + esc(b ? where : 'never required') + '</i></span>';
    btn.setAttribute('aria-label', (b ? (b.name ? b.name + ', your Boat, ' : 'Your Boat, ') + where : 'No Boat yet. Build your Boat') + '. Open the Boat menu');
    var pv = trailPrev(), backLink = pv ? '<a href="' + esc(pv.href) + '" data-rc="back">← Back to ' + esc(pv.n) + '</a>' : '';
    // Once someone has found their way through the mist, the way back to Wyrdos Bay stays in their Boat's menu.
    // The Becoming Quest, from the Solstice: an invitation, or the way back to your route map.
    function questLink() { var Q = window.RiverQuest; if (!Q || !Q.open() || here() === '/becoming-quest') { return ''; } return Q.begun() ? '<a href="/becoming-quest#voyage">Your Becoming Quest route map</a>' : '<a href="/becoming-quest">The Becoming Quest: a Solstice quest</a>'; }
    function wyrdBack() { var W = window.RiverWyrd; return (W && W.arrived() && here() !== '/wyrdos-bay') ? '<a href="/wyrdos-bay">Through the mist to Wyrdos Bay</a>' : ''; }
    var items = b ? [
      backLink,
      '<p>' + esc((b.name || 'Your Boat') + (NODE[here()] ? ' is moored here while you explore. You are ' + where + '.' : ' is with you, ' + where + '.')) + '</p>',
      mini(b),
      '<a href="/boat"><b>Open your Boat</b></a>',
      (b.wake && b.wake.length ? '<a href="/flow?voyage=1">Launch your Boat on the River</a>' : ''),
      '<a href="/flow">See the whole River</a>',
      '<button type="button" data-rc="drift">Let the current take me</button>',
      questLink(),
      wyrdBack(),
      '<a class="rc-quiet" href="/flow?raven=find">Not sure where to go next? Ask Raven</a>',
      (INLET[here()] ? '' : '<button type="button" class="rc-quiet" data-rc="tuck">' + (tucked() ? 'Bring your Boat back into view' : 'Tuck your Boat away') + '</button>')
    ] : [
      backLink,
      '<p>A Boat can carry what you gather along the River: practices, Beings, keepsakes. It is never required.</p>',
      mini(null),
      '<a href="/boat"><b>Build your Boat</b></a>',
      '<a href="/flow">See the whole River</a>',
      '<button type="button" data-rc="drift">Let the current take me</button>',
      questLink(),
      wyrdBack(),
      '<a class="rc-quiet" href="/flow?raven=find">Not sure where to begin? Ask Raven</a>',
      (INLET[here()] ? '' : '<button type="button" class="rc-quiet" data-rc="tuck">' + (tucked() ? 'Bring this back into view' : 'Tuck this away') + '</button>')
    ];
    menu.innerHTML = items.join('');
    var bk = menu.querySelector('[data-rc="back"]'); if (bk && pv) { bk.addEventListener('click', function () { trailGo(pv); }); }
    var dr = menu.querySelector('[data-rc="drift"]'); if (dr) { dr.addEventListener('click', function () { close(); if (window.RiverPlay) { window.RiverPlay.drift(); } else { location.href = '/flow'; } }); }
    var t = menu.querySelector('[data-rc="tuck"]');
    if (t) { t.addEventListener('click', function () { setTucked(!tucked()); close(); render(); }); }
  }
  // A small map of the River with you on it.
  function mini(b) {
    var cur = NODE[here()], L = window.RiverBoatLooks, seen = {};
    (b && Array.isArray(b.wake) ? b.wake : []).forEach(function (e) { if (e && e.w) { seen[e.w] = 1; } });
    var dots = Object.keys(NODE).map(function (k) { var n = NODE[k], on = cur && cur[0] === n[0]; return '<circle cx="' + n[1] * 10 + '" cy="' + n[2] * 10 + '" r="' + (on ? 30 : 17) + '" fill="' + (on ? '#E8C77A' : seen[n[0]] ? '#9FD3DC' : '#F5EEE1') + '" fill-opacity="' + (on || seen[n[0]] ? 1 : 0.45) + '"/>'; }).join('');
    var moored = cur && L && b ? '<image href="' + L.uri(L.lookOf(b), L.keepsakesFor(b)) + '" x="' + (cur[1] * 10 - 95) + '" y="' + (cur[2] * 10 + 22) + '" width="190" height="140"/>' : '';
    var label = cur ? 'You are here: ' + cur[0] : here() === '/flow' ? 'The whole River' : 'Somewhere along the River';
    return '<a class="rc-mini" href="/flow" aria-label="' + esc(label + '. See the whole River') + '"><svg viewBox="0 0 1000 1000" aria-hidden="true"><path d="' + FLOW + '" fill="none" stroke="#9FD3DC" stroke-opacity=".55" stroke-width="22" stroke-linecap="round"/>' + dots + moored + '</svg><span>' + esc(label) + '</span></a>';
  }
  // On the whole River's map, your Boat waits moored beside the water you were last in.
  function moor() {
    if (here() !== '/flow') { return; }
    var b = boat(), last = null; try { last = JSON.parse(localStorage.getItem(HKEY) || 'null'); } catch (e) {}
    var n = last && NODE[last.p], L = window.RiverBoatLooks;
    var inner = document.querySelector('.mapinner'), old = document.querySelector('.rc-moor');
    if (!b || !n || !inner || !L) { if (old) { old.remove(); } return; }
    var sailing = !!document.querySelector('.vboat.on');
    if (old && old.getAttribute('data-p') === last.p && inner.contains(old)) { old.style.display = sailing ? 'none' : ''; return; }
    if (old) { old.remove(); }
    // Moor beside the water, on whichever side has the most open space, so no card is covered.
    var Wd = inner.offsetWidth || 760, Ht = inner.offsetHeight || Wd, nx = n[1] / 100 * Wd, ny = n[2] / 100 * Ht;
    var spots = [[0, 34], [-96, 6], [96, 6], [0, -64], [-80, 34], [80, 34]], best = spots[0], bestD = -1;
    spots.forEach(function (sp) {
      var bx = nx + sp[0], by = ny + sp[1], near = 1e9;
      if (bx < 34 || bx > Wd - 34 || by < 20 || by > Ht - 30) { return; }
      Object.keys(NODE).forEach(function (k) { if (k === last.p) { return; } var o = NODE[k], dx = (o[1] / 100 * Wd - bx) / 1.7, dy = o[2] / 100 * Ht - by; near = Math.min(near, Math.sqrt(dx * dx + dy * dy)); });
      if (near > bestD + 6) { bestD = near; best = sp; }
    });
    var label = (b.name || 'Your Boat') + ' is moored here';
    var m = document.createElement('a'); m.className = 'rc-moor'; m.href = '/boat'; m.setAttribute('data-p', last.p);
    m.setAttribute('aria-label', label + ', by ' + n[0] + '. Open your Boat'); m.title = label;
    m.style.left = 'calc(' + n[1] + '% + ' + best[0] + 'px)'; m.style.top = 'calc(' + n[2] + '% + ' + (best[1] - 24) + 'px)';
    m.innerHTML = '<img src="' + L.uri(L.lookOf(b), L.keepsakesFor(b)) + '" alt=""><i>' + esc(label) + '</i>';
    inner.appendChild(m);
  }
  // ---- Follow the flow: Upstream and Downstream at the foot of each water ----
  function flowNav() {
    var i = ORDER.indexOf(here()); if (i < 0) { return; }
    if (document.querySelector('.rc-flow')) { return; }
    var foot = document.querySelector('.rr-root footer'); if (!foot || !foot.parentNode) { return; }
    var up = NODE[ORDER[i - 1]] ? ORDER[i - 1] : null, down = NODE[ORDER[i + 1]] ? ORDER[i + 1] : null;
    var nav = document.createElement('nav'); nav.className = 'rc-flow'; nav.setAttribute('aria-label', 'Follow the River'); nav.setAttribute('data-rr-keep', '');
    nav.innerHTML = (up ? '<a class="rc-up" href="' + up + '"><i>Upstream</i><b>' + esc(NODE[up][0]) + '</b></a>' : '<span></span>') +
      '<a class="rc-whole" href="/flow">See the whole River</a>' +
      (down ? '<a class="rc-down" href="' + down + '"><i>Downstream</i><b>' + esc(NODE[down][0]) + '</b></a>' : '<span></span>');
    foot.parentNode.insertBefore(nav, foot);
  }
  // ---- Kept: a short note saying what just came aboard, and where it lives ----
  function counts(b) { var c = {}; if (b) { Object.keys(SHELF).forEach(function (k) { c[k] = Array.isArray(b[k]) ? b[k].length : 0; }); } return c; }
  function kept() {
    var b = boat(); if (!b) { return; }
    var now = counts(b), hit = null;
    Object.keys(SHELF).forEach(function (k) { if (!hit && (now[k] || 0) > (snap[k] || 0)) { hit = k; } });
    snap = now; if (!hit) { return; }
    var arr = b[hit], it = arr[arr.length - 1] || {}, title = it.title || it.name || '';
    var t = document.querySelector('.rc-kept'); if (!t) { t = document.createElement('div'); t.className = 'rc-kept'; t.setAttribute('role', 'status'); root.insertBefore(t, menu); }
    t.innerHTML = '<p>' + (title ? '“' + esc(title) + '” is now in ' : 'Now in ') + esc(b.name || 'your Boat') + ', ' + SHELF[hit][0] + '.</p><a href="/boat#' + SHELF[hit][1] + '">See it in your Boat</a><button type="button" aria-label="Close this note">×</button>';
    t.hidden = false;
    t.querySelector('button').addEventListener('click', function () { t.hidden = true; });
    clearTimeout(t._h); t._h = setTimeout(function () { t.hidden = true; }, 9000);
  }
  function close() { open = false; menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  function toggle() { open = !open; menu.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) { var f = menu.querySelector('a'); if (f) { try { f.focus(); } catch (e) {} } } }
  function pulse() { render(); root.classList.add('rc-pulse'); setTimeout(function () { root.classList.remove('rc-pulse'); }, 2600); }

  function start() {
    if (!document.getElementById('rc-css')) { var st = document.createElement('style'); st.id = 'rc-css'; st.textContent = css; document.head.appendChild(st); }
    root = document.createElement('div'); root.className = 'rc';
    menu = document.createElement('div'); menu.className = 'rc-menu'; menu.hidden = true; menu.setAttribute('role', 'region'); menu.setAttribute('aria-label', 'Your Boat');
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'rc-boat'; btn.setAttribute('aria-expanded', 'false');
    root.appendChild(menu); root.appendChild(btn); document.body.appendChild(root);
    // Leave room at the foot of the page, so nothing ends up hidden beneath your Boat.
    var pad = parseInt(window.getComputedStyle(document.body).paddingBottom, 10) || 0; if (pad < 84) { document.body.style.paddingBottom = '84px'; }
    btn.addEventListener('click', toggle);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { close(); try { btn.focus(); } catch (x) {} } });
    document.addEventListener('click', function (e) { if (open && !root.contains(e.target)) { close(); } });
    window.addEventListener('storage', function (e) { if (e.key === 'rr.boat.v1') { render(); } });
    var rb = window.RiverBoat;
    snap = counts(boat());
    if (rb && rb.touched && !rb._rcWrapped) { var orig = rb.touched; rb.touched = function () { var r = orig.apply(rb, arguments); setTimeout(pulse, 60); setTimeout(kept, 80); return r; }; rb._rcWrapped = true; }
    flowNav(); setInterval(flowNav, 1500);
    render();
    // Remember the water you are in, so your Boat can wait for you there on the whole River's map.
    if (NODE[here()]) { try { localStorage.setItem(HKEY, JSON.stringify({ p: here(), at: Date.now() })); } catch (e) {} }
    moor(); setInterval(moor, 1500);
    // Step aside while Raven is speaking, or a note from the River is open.
    setInterval(function () {
      var g = document.querySelector('.gbubble'), n = document.querySelector('.wy-note, .wy-entry');
      var busy = !!n; if (g && !busy) { var cs = window.getComputedStyle(g), r = g.getBoundingClientRect(); busy = cs.display !== 'none' && cs.visibility !== 'hidden' && r.height > 0; }
      root.classList.toggle('rc-hide', busy);
    }, 700);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
