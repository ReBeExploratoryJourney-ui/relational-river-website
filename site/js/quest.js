/*
 * The Becoming Quest: a seasonal quest on the Relational River (RR), opening at the Solstice.
 *
 * Everything on the River is becoming something: water becoming cloud, seed becoming tree,
 * and RR still becoming what RR is becoming. Someone who begins the Voyage carries a route map
 * with seven waters. At each, Raven leaves a question, and whatever they write (a "seed") is
 * kept on their own device, and in Your Boat if they have one (so it travels with them when
 * signed in). Nothing is sent anywhere, unless they choose to offer a wish for the River's
 * becoming at the end.
 *
 * RiverQuest = { open, round, opens, stops, state, begun, begin, seed, ripple, piece, ask, join }
 */
(function () {
  'use strict';
  var KEY = 'rr.quest.v1', BKEY = 'rr.boat.v1';
  var ROUND = 'becoming-2026-12';
  var OPENS = [2026, 12, 21]; // local date on which this round opens
  var STOPS = [
    { k: 'source', name: 'Source', path: '/source', x: 10, y: 20, mx: 18, my: 8,
      deep: 'Think of a source in your life that you had to return to, or protect, before something new could flow. What is asking for that kind of tending now?',
      ask: 'Every river begins as a trickle. What small beginning is stirring in you this season?' },
    { k: 'springs', name: 'Springs', path: '/springs', x: 26, y: 38, mx: 62, my: 18,
      deep: 'Springs carry rain that fell long ago. Which old teachings, from people, places or ancestors, are surfacing in how you live now, and what are you doing with them?',
      ask: 'Springs rise from rain that fell long ago. What has been seeping into you lately, that might be ready to surface?' },
    { k: 'groundwater', name: 'Groundwater', path: '/groundwater', x: 20, y: 72, mx: 22, my: 32,
      deep: 'Beneath everything we do, unseen relationships hold us up. Which relationship, with people or with the rest of the living world, is quietly carrying you right now, and how are you tending it in return?',
      ask: 'Beneath our feet, roots and fungi weave together unseen. What quiet connection is helping you become?' },
    { k: 'lakes', name: 'Lakes', path: '/lakes', x: 44, y: 58, mx: 66, my: 46,
      deep: 'A lake holds many waters at once. Where are you holding a difference, a tension or a grief together with others, and what is it teaching you about belonging?',
      ask: 'A still lake holds the whole sky. Who helps you become more fully yourself, and whose becoming are you helping?' },
    { k: 'ocean', name: 'Ocean', path: '/ocean', x: 62, y: 80, mx: 24, my: 60,
      deep: 'A river becomes the sea without losing a single drop. Where are you learning to belong to something larger, without disappearing into it or taking it over?',
      ask: 'A river becomes the sea without losing a single drop. What larger becoming are you part of?' },
    { k: 'well', name: 'The Well', path: '/well', x: 70, y: 40, mx: 64, my: 73,
      deep: 'What are you still carrying from an old story of how the world works? What would it take to set it down, and who would you want beside you when you do?',
      ask: 'Trees let their leaves go to make room for what comes next. What might you set down, to make room for what you are becoming?' },
    { k: 'moon', name: 'Moon', path: '/moon', x: 86, y: 16, mx: 24, my: 86,
      deep: 'Moon keeps time with the tides. Which rhythms of your life feel out of tune with the living world around you, and what is one way you are coming back into time?',
      ask: 'Moon is always becoming: waxing, waning, new again. Where are you in your own cycle right now?' }
  ];

  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function obj(o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function stamp() { return new Date().toISOString(); }
  function later(a, b) { if (!a) { return b; } if (!b) { return a; } return (a.at || '') >= (b.at || '') ? a : b; }

  // Joining what this device knows with what Your Boat carries; the latest of each seed wins.
  function join(a, b) {
    a = obj(a); b = obj(b);
    var out = { round: a.round || b.round || ROUND, began: [a.began, b.began].filter(Boolean).sort()[0] || '', seeds: {} };
    var sa = obj(a.seeds), sb = obj(b.seeds);
    Object.keys(sa).concat(Object.keys(sb)).forEach(function (k) { var v = later(sa[k], sb[k]); if (v) { out.seeds[k] = v; } });
    var pc = later(a.ripple, b.ripple); if (pc) { out.ripple = pc; }
    if (a.wished || b.wished) { out.wished = [a.wished, b.wished].filter(Boolean).sort().pop(); }
    var pz = later(a.piece, b.piece); if (pz) { out.piece = pz; }
    var rq = later(a.rq, b.rq); if (rq) { out.rq = rq; }
    var cd = later(a.card, b.card); if (cd) { out.card = cd; }
    var gp = later(a.group, b.group); if (gp) { out.group = gp; }
    var cp = later(a.compass, b.compass); if (cp) { out.compass = cp; }
    var dp = later(a.depth, b.depth); if (dp) { out.depth = dp; }
    if (a.crossed || b.crossed) { out.crossed = [a.crossed, b.crossed].filter(Boolean).sort()[0]; }
    var ma = obj(a.moonq), mb = obj(b.moonq); out.moonq = {};
    Object.keys(ma).concat(Object.keys(mb)).forEach(function (k) { var v = later(ma[k], mb[k]); if (v) { out.moonq[k] = v; } });
    return out;
  }
  function state() {
    var s = join(get(KEY), (obj(get(BKEY)).quest));
    return s;
  }
  function save(s) {
    put(KEY, s);
    var b = get(BKEY);
    if (b && b.v === 1) { b.quest = join(b.quest, s); b.dirty = true; put(BKEY, b); if (window.RiverBoat && window.RiverBoat.touched) { try { window.RiverBoat.touched(); } catch (e) {} } }
  }

  function previewing() {
    try { if (/[?&]quest=preview\b/.test(location.search)) { sessionStorage.setItem('rr.quest.preview', '1'); } return sessionStorage.getItem('rr.quest.preview') === '1'; } catch (e) { return false; }
  }
  function open() {
    var t = new Date(), today = t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate();
    return today >= OPENS[0] * 10000 + OPENS[1] * 100 + OPENS[2] || previewing();
  }
  function begun() { return !!state().began; }
  function begin() { var s = state(); if (!s.began) { s.began = stamp().slice(0, 10); s.round = ROUND; save(s); } return s; }
  function seed(k, text) {
    var s = state(); text = String(text || '').trim().slice(0, 600);
    s.seeds[k] = { t: text, at: stamp() };
    if (!s.began) { s.began = stamp().slice(0, 10); }
    save(s); return s;
  }
  function ripple(text) { var s = state(); s.ripple = { t: String(text || '').slice(0, 1200), at: stamp() }; save(s); return s; }
  function wished() { var s = state(); s.wished = stamp(); save(s); return s; }
  function piece(text, frame) { var s = state(); s.piece = { t: String(text || '').slice(0, 8000), frame: frame || 0, at: stamp() }; if (!s.began) { s.began = stamp().slice(0, 10); } save(s); return s; }

  // ---- Raven's question, waiting at each of the seven waters ----
  function here() { var p = location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, ''); return p || '/'; }
  var css = false, note = null, lastFocus = null;
  function addCss() {
    if (css) { return; } css = true;
    var st = document.createElement('style');
    st.textContent =
      '.tq-pill{position:fixed;z-index:55;left:16px;bottom:18px;display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 16px 8px 10px;border-radius:24px 20px 22px 18px;border:1px solid rgba(232,199,122,.6);background:#14163A;color:#EFE6D2;font-family:Jost,sans-serif;font-size:15px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35)}' +
      '.tq-pill svg{width:30px;height:30px;flex:0 0 auto}' +
      '.tq-pill.got{border-color:rgba(159,211,220,.6)}' +
      '.tq-pill:focus-visible,.tq-note button:focus-visible,.tq-note a:focus-visible,.tq-note textarea:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}' +
      '.tq-note{position:fixed;z-index:60;left:50%;bottom:24px;transform:translateX(-50%);width:min(500px,calc(100vw - 28px));max-height:calc(100vh - 48px);overflow:auto;box-sizing:border-box;background:#14163A;color:#EFE6D2;border:1px solid rgba(232,199,122,.45);border-radius:18px 24px 16px 22px;padding:22px 22px 18px;font-family:Jost,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.5)}' +
      '.tq-note .k{margin:0 0 4px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#E8C77A}' +
      '.tq-note .q{margin:6px 0 10px;font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;font-size:19px;line-height:1.5}' +
      '.tq-note .s{margin:0 0 10px;font-size:14px;line-height:1.5;color:#C9CCD6}' +
      '.tq-note textarea{width:100%;box-sizing:border-box;min-height:96px;padding:10px 12px;border-radius:12px;border:1px solid rgba(239,230,210,.4);background:rgba(11,20,40,.7);color:#EFE6D2;font-family:Jost,sans-serif;font-size:16px;line-height:1.5}' +
      '.tq-note .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}' +
      '.tq-note button{min-height:44px;padding:8px 16px;border-radius:14px 18px 12px 16px;border:1.5px solid #EFE6D2;background:transparent;color:#EFE6D2;font-family:Jost,sans-serif;font-weight:600;font-size:15px;cursor:pointer}' +
      '.tq-note button.solid{background:#EFE6D2;color:#14163A}' +
      '.tq-note a{color:#E8C77A}' +
      '.tq-what{margin:2px 0 10px;padding:8px 12px;border:1px dashed rgba(232,199,122,.45);border-radius:12px 16px 10px 14px}.tq-what summary{cursor:pointer;font-size:14px;font-weight:600;color:#E8C77A;min-height:28px}' +
      '@media (max-width:560px){.tq-pill{bottom:84px}}' +
      '@media print{.tq-pill,.tq-note{display:none}}';
    document.head.appendChild(st);
  }
  function close() { if (note) { note.remove(); note = null; document.removeEventListener('keydown', onKey); if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} } } }
  function onKey(e) { if (e.key === 'Escape') { close(); } }
  var RAVEN = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#232B47"/><path d="M30.3 7.4 L26.8 6.7 L23.1 6.0 L20.2 7.7 L16.3 12.5 L12.9 17.4 L10.5 21.0 L9.5 26.0 L12.2 34.0 L14.8 32.3 L17.7 29.9 L18.9 28.9 L20.4 25.1 L21.2 25.0 L26.2 20.0 L26.8 16.2 L27.5 11.7 L27.8 8.6 L30.5 7.9 Z" fill="#0E1024" stroke="#8C9BE0" stroke-opacity=".55" stroke-width=".6"/><circle cx="25.0" cy="7.7" r="1.1" fill="#E8C77A"/></svg>';
  function ask(k) {
    var st = STOPS.filter(function (x) { return x.k === k; })[0]; if (!st) { return; }
    addCss(); close(); lastFocus = document.activeElement;
    var s = state(), had = s.seeds[k] && s.seeds[k].t ? s.seeds[k].t : '', dv = depth(), qtext = askFor(st);
    var n = Object.keys(s.seeds).filter(function (q) { return s.seeds[q] && s.seeds[q].t; }).length;
    note = document.createElement('div'); note.className = 'tq-note'; note.setAttribute('role', 'dialog'); note.setAttribute('aria-modal', 'false'); note.setAttribute('aria-label', 'Raven’s question at ' + st.name);
    note.innerHTML = '<p class="k">The Becoming Quest · ' + esc(st.name) + '</p>' +
      // For anyone who meets Raven's question before knowing the quest: what this is, in a few plain lines (open until a first seed is gathered).
      '<details class="tq-what"' + (n ? '' : ' open') + '><summary>What is the Becoming Quest?</summary><p class="s" style="margin:6px 0 0">A seasonal quest on the Relational River, flowing until the Spring Equinox on 20 March. On its Voyage, Raven leaves one question at each of seven waters, and this is the question at ' + esc(st.name) + '. Whatever you write is a seed, kept on your own device. Gather all seven and a treasure of your own waits on your route map. Free, no account, and you can stop any time. <a href="/becoming-quest">See the whole quest</a></p></details>' +
      '<p class="s" style="margin:0;width:30px;height:30px" role="img" aria-label="Raven asks">' + RAVEN + '</p><p class="q">' + esc(qtext) + '</p>' +
      '<p class="s" style="margin:-4px 0 10px"><button type="button" data-tq="depth" style="min-height:36px;padding:4px 12px;font-weight:500;font-size:14px">' + (dv === 'deep' ? 'A gentler question, please' : 'A deeper question, please') + '</button></p>' +
      '<p class="s">If you can, head outside for a few minutes first, and find a Being nearby who is also becoming: a bud, a cloud, a creek, a sky. A line is plenty. It stays on your device' + (get(BKEY) ? ', and in Your Boat' : '') + '.</p>' +
      '<label for="tq-seed" class="s" style="display:block;margin-bottom:4px">Your seed from ' + esc(st.name) + '</label>' +
      '<textarea id="tq-seed" maxlength="600" placeholder="A line, a noticing, a Being you met…">' + esc(had) + '</textarea>' +
      '<div class="row"><button type="button" class="solid" data-tq="keep">Gather this seed</button><button type="button" data-tq="close">Not now</button><a href="/becoming-quest">Your route map</a></div>' +
      '<p class="s tq-said" role="status" aria-live="polite" style="margin:8px 0 0">' + (n ? n + ' of 7 seeds gathered so far.' : '') + '</p>';
    document.body.appendChild(note); document.addEventListener('keydown', onKey);
    var ta = note.querySelector('textarea'); setTimeout(function () { try { ta.focus(); } catch (e) {} }, 30);
    note.querySelector('[data-tq="close"]').addEventListener('click', close);
    note.querySelector('[data-tq="depth"]').addEventListener('click', function () { var keep = ta.value; setDepth(depth() === 'deep' ? 'gentle' : 'deep'); ask(k); var t2 = note && note.querySelector('textarea'); if (t2 && keep) { t2.value = keep; } });
    note.querySelector('[data-tq="keep"]').addEventListener('click', function () {
      var s2 = seed(k, ta.value), m = Object.keys(s2.seeds).filter(function (q) { return s2.seeds[q] && s2.seeds[q].t; }).length;
      var said = note.querySelector('.tq-said');
      said.textContent = ta.value.trim() ? (m >= 7 ? 'All seven seeds gathered. The treasure waits on your route map.' : 'Gathered. ' + m + ' of 7 seeds so far.') : 'Seed set aside.';
      pill(k);
      var cl = note.querySelector('[data-tq="close"]'); if (cl) { cl.textContent = 'Fold it away'; }
    });
  }
  var pillEl = null;
  function pill(k) {
    var st = STOPS.filter(function (x) { return x.k === k; })[0]; if (!st) { return; }
    addCss(); var s = state(), has = s.seeds[k] && s.seeds[k].t;
    if (!pillEl) { pillEl = document.createElement('button'); pillEl.type = 'button'; pillEl.className = 'tq-pill'; pillEl.addEventListener('click', function () { ask(k); }); document.body.appendChild(pillEl); }
    pillEl.classList.toggle('got', !!has);
    pillEl.innerHTML = RAVEN + '<span>' + (has ? 'Your seed from ' + esc(st.name) + ' is gathered' : 'Raven has a question for your Becoming Quest') + '</span>';
    pillEl.setAttribute('aria-label', has ? 'The Becoming Quest: your seed from ' + st.name + ' is gathered. Open it' : 'The Becoming Quest: Raven has a question for you at ' + st.name);
  }
  function wake() {
    if (!open() || !begun()) { return; }
    var p = here(), st = STOPS.filter(function (x) { return x.path === p; })[0], g = group();
    if (st && (!g || !g.w || g.w.indexOf(st.k) >= 0)) { pill(st.k); }
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', function () { setTimeout(wake, 900); }); } else { setTimeout(wake, 900); }


  // ---- The Ripple's three feathers: out there, on the River, within ----
  function rqSet(patch) { var s = state(), r = Object.assign({}, obj(s.rq), patch, { at: stamp() }); s.rq = r; save(s); return s; }
  function rqBeing(who, what) { return rqSet({ who: String(who || '').trim().slice(0, 120), what: String(what || '').trim().slice(0, 300), started: obj(state().rq).started || stamp() }); }
  function rqStart() { if (!obj(state().rq).started) { return rqSet({ started: stamp() }); } return state(); }
  function rqFound() { return rqSet({ found: stamp(), started: obj(state().rq).started || stamp() }); }
  function compass(c) { var s = state(); s.compass = Object.assign({}, obj(c), { at: stamp() }); save(s); return s; }
  // 'gentle' or 'deep': chosen from the compass, and changeable at any water.
  function depth() { var s = state(); if (s.depth && s.depth.v) { return s.depth.v; } return obj(s.compass).depth === 'living' ? 'deep' : 'gentle'; }
  function setDepth(v) { var s = state(); s.depth = { v: v === 'deep' ? 'deep' : 'gentle', at: stamp() }; save(s); return s; }
  function cardStyle(st) { var s = state(); s.card = { s: st, at: stamp() }; save(s); return s; }

  // ---- Moon, as she is on a given day ----
  function moon(ms) {
    var syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14) / 86400000, now = (ms || Date.now()) / 86400000;
    var age = ((now - ref) % syn + syn) % syn, p = age / syn;
    var name = age < 1.4 || age > 28.1 ? 'new' : age < 6.4 ? 'waxing crescent' : age < 8.4 ? 'first quarter' : age < 13.8 ? 'waxing gibbous' : age < 15.8 ? 'full' : age < 21.1 ? 'waning gibbous' : age < 23.1 ? 'last quarter' : 'waning crescent';
    return { p: p, name: name };
  }
  function moonPath(p, cx, cy, r) {
    var rx = Math.abs(Math.cos(2 * Math.PI * p)) * r, waxing = p < 0.5, crescent = (p < 0.25 || p > 0.75);
    var outer = waxing ? 1 : 0, inner = waxing ? (crescent ? 0 : 1) : (crescent ? 1 : 0);
    return 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 ' + outer + ' ' + cx + ' ' + (cy + r) + ' A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + inner + ' ' + cx + ' ' + (cy - r) + ' Z';
  }
  // Moon from the photograph: the whole of Moon softly (earthshine), then the lit part clipped to the phase.
  var MOON_IMG = '/assets/65d5e771747b3670dcaa271a5a85ddc8.png';
  function moonImg(cx, cy, r, op, clip) {
    return '<image href="' + MOON_IMG + '" x="' + (cx - r).toFixed(1) + '" y="' + (cy - r).toFixed(1) + '" width="' + (2 * r).toFixed(1) + '" height="' + (2 * r).toFixed(1) + '"' + (op < 1 ? ' opacity="' + op + '"' : '') + (clip ? ' clip-path="url(#' + clip + ')"' : '') + '/>';
  }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function niceDate(iso) { try { return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function seasonWord(h, iso) { var m = new Date(iso || Date.now()).getMonth(); var north = m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; var south = { winter: 'summer', spring: 'autumn', summer: 'winter', autumn: 'spring' }[north]; return h === 's' ? south : north; }

  // ---- The becoming cards ----
  var CARD_CSS = false;
  function cardCss() {
    if (CARD_CSS) { return; } CARD_CSS = true;
    var st = document.createElement('style');
    st.textContent =
      '.bc{position:relative;width:min(420px,100%);margin:0 auto;font-family:Jost,sans-serif;-webkit-font-smoothing:antialiased}' +
      '.bc .words{font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;white-space:pre-wrap;overflow-wrap:anywhere}' +
      // Tide and Moon
      '.bc-moon{aspect-ratio:3/4;border-radius:18px;overflow:hidden;background:radial-gradient(ellipse at 50% 18%,#3A3F86 0%,#1A1D4A 46%,#0A1026 100%);color:#F3E6C4;box-shadow:0 18px 50px rgba(0,0,0,.5),inset 0 0 0 1px rgba(232,199,122,.35)}' +
      '.bc-moon svg.bg{position:absolute;inset:0;width:100%;height:100%}' +
      '.bc-moon .in{position:absolute;left:9%;right:9%;top:37%;bottom:22%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}' +
      '.bc-moon .k{font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#C9D6E0;margin-bottom:10px}' +
      '.bc-moon .words{font-size:clamp(17px,4.4vw,21px);line-height:1.5;opacity:0;animation:bcfade 2.4s ease .6s forwards}' +
      '.bc-moon .foot{position:absolute;left:0;right:0;bottom:5.5%;text-align:center;font-size:11px;letter-spacing:.08em;color:#C9D6E0}' +
      '.bc-moon .tide{animation:bctide 9s ease-in-out infinite alternate}.bc-moon .tide2{animation:bctide 12s ease-in-out infinite alternate-reverse}' +
      '.bc-moon .glow{animation:bcglow 5s ease-in-out infinite alternate}' +
      '@keyframes bcfade{to{opacity:1}}@keyframes bctide{from{transform:translateX(-24px)}to{transform:translateX(24px)}}@keyframes bcglow{from{opacity:.35}to{opacity:.75}}' +
      // Specimen of becoming
      '.bc-herb{aspect-ratio:4/5;background:#F2E8D2 url(/_blob/0aab009eb547b7652846ddf7be52a067) center/520px;background-blend-mode:multiply;color:#2F2B28;box-shadow:0 16px 40px rgba(0,0,0,.45);transform:rotate(-1.2deg)}' +
      '.bc-herb svg.bg{position:absolute;inset:0;width:100%;height:100%}' +
      '.bc-herb .frond{stroke-dasharray:1400;stroke-dashoffset:1400;animation:bcdraw 4.5s ease forwards}' +
      '.bc-herb .pinna{opacity:0;animation:bcfade 1.2s ease forwards}' +
      '@keyframes bcdraw{to{stroke-dashoffset:0}}' +
      '.bc-herb .in{position:absolute;left:45%;right:7%;top:7%;bottom:42%;display:flex;flex-direction:column;justify-content:center}' +
      '.bc-herb .k{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#7A5A3E;margin-bottom:8px}' +
      '.bc-herb .words{font-size:clamp(15px,3.9vw,19px);line-height:1.5;color:#2A2420;opacity:0;animation:bcfade 2s ease 1.6s forwards}' +
      '.bc-herb .label{position:absolute;right:6%;bottom:6%;width:52%;background:#FBF6EA;border:1.5px solid #5A4A3C;padding:9px 11px;font-size:10.5px;line-height:1.55;letter-spacing:.04em;color:#3A2E24;box-shadow:2px 3px 0 rgba(90,74,60,.25)}' +
      '.bc-herb .label b{display:block;font-family:"Averia Serif Libre",Georgia,serif;font-size:13px;letter-spacing:0;margin-bottom:3px}' +
      '.bc-herb .label span{display:block;border-top:1px dotted #9A866F;padding-top:2px;margin-top:2px}' +
      '.bc-herb .label i{font-style:normal;text-transform:uppercase;font-size:9.5px;letter-spacing:.12em;color:#7A5A3E;margin-right:6px}' +
      // Raven's sealed letter
      '.bc-seal{aspect-ratio:3/4;perspective:1200px}' +
      '.bc-seal .env{position:absolute;left:0;right:0;bottom:0;height:62%;border-radius:10px;background:linear-gradient(160deg,#2C3760,#1A2240);box-shadow:0 18px 44px rgba(0,0,0,.5);z-index:3}' +
      '.bc-seal .back{position:absolute;left:0;right:0;bottom:0;height:62%;border-radius:10px;background:#141B33;z-index:1}' +
      '.bc-seal .flap{position:absolute;left:0;right:0;top:38%;height:46%;transform-origin:top center;z-index:4;transition:transform 1.1s ease}' +
      '.bc-seal .flap svg{width:100%;height:100%;display:block}' +
      '.bc-seal .wax{position:absolute;left:50%;top:76%;width:22%;transform:translate(-50%,-50%);z-index:5;transition:opacity .5s ease,transform .6s ease;cursor:pointer;border:none;background:none;padding:0}' +
      '.bc-seal .wax svg{width:100%;display:block;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}' +
      '.bc-seal .for{position:absolute;left:0;right:0;bottom:8%;z-index:4;text-align:center;font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;color:#E9DFC9;font-size:15px}' +
      '.bc-seal .letter{position:absolute;left:6%;right:6%;top:40%;height:56%;z-index:2;background:#F7EFDC url(/_blob/0aab009eb547b7652846ddf7be52a067) center/520px;background-blend-mode:multiply;border-radius:4px;transition:transform 1.4s cubic-bezier(.2,.7,.2,1) .7s,height 1.4s ease .7s;box-shadow:0 6px 20px rgba(0,0,0,.35);overflow:hidden;color:#2F2B28}' +
      '.bc-seal .letter .rim{position:absolute;inset:8px;border:1.5px solid #C29A4A;border-radius:3px;pointer-events:none}' +
      '.bc-seal .letter .in{position:absolute;left:12%;right:12%;top:22%;bottom:14%;display:flex;flex-direction:column;justify-content:center;text-align:center}' +
      '.bc-seal .letter .k{font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#8A6A3A;margin-bottom:10px}' +
      '.bc-seal .letter .words{font-size:clamp(16px,4.2vw,20px);line-height:1.55}' +
      '.bc-seal .letter .sig{position:absolute;left:12%;right:12%;bottom:6%;text-align:center;font-size:10.5px;letter-spacing:.08em;color:#7A5A3E}' +
      '.bc-seal .letter .feather{position:absolute;left:50%;top:3%;width:15%;opacity:.85;transform:translateX(-50%) rotate(-62deg);transform-origin:center}' +
      '.bc-seal.open .flap{transform:rotateX(180deg)}' +
      '.bc-seal.open .flap{z-index:1}' +
      '.bc-seal.open .wax{opacity:0;transform:translate(-50%,-50%) scale(.6);pointer-events:none}' +
      '.bc-seal.open .letter{transform:translateY(-52%);height:90%;z-index:6}' +
      '.bc-seal .hint{position:absolute;left:0;right:0;top:-6px;text-align:center;font-size:13px;color:#C9D6E0;font-style:italic}' +
      '.bc-seal.open .hint{display:none}' +
      '@media (prefers-reduced-motion: reduce){.bc *{animation:none !important;transition:none !important}.bc-moon .words,.bc-herb .words,.bc-herb .pinna{opacity:1}.bc-herb .frond{stroke-dashoffset:0}}';
    document.head.appendChild(st);
  }
  function featherSvg(col) {
    return '<svg viewBox="0 0 120 300" aria-hidden="true"><path d="M60 290 C58 210 52 120 70 12" stroke="' + col + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M70 14 C30 60 22 140 46 236 C52 250 57 262 60 270 C64 230 82 150 96 90 C104 56 90 28 70 14 Z" fill="#1E2236" opacity=".88"/>' +
      '<g stroke="#3B4266" stroke-width="1.1" opacity=".8">' + (function () { var o = ''; for (var i = 0; i < 18; i++) { var y = 40 + i * 12; o += '<path d="M' + (67 - i * 0.4) + ' ' + y + ' L' + (34 + i * 0.6) + ' ' + (y + 16) + '"/><path d="M' + (68 - i * 0.4) + ' ' + y + ' L' + (94 - i * 1.3) + ' ' + (y + 12) + '"/>'; } return o; })() + '</g></svg>';
  }
  function waxSvg(seed) {
    var R = rng(seed), pts = []; for (var i = 0; i < 28; i++) { var a = i / 28 * Math.PI * 2, r = 46 + R() * 6; pts.push((50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1)); }
    return '<svg viewBox="0 0 100 100"><path d="M' + pts.join(' L') + ' Z" fill="#8E2A2A"/><circle cx="50" cy="50" r="33" fill="none" stroke="#6E1C1C" stroke-width="2.5"/>' +
      '<path d="M50 74 C49 62 47 46 55 27 C40 36 36 52 44 68 Z" fill="#6E1C1C"/><path d="M50 76 C50 60 51 44 56 26" stroke="#B4473F" stroke-width="1.6" fill="none"/><circle cx="38" cy="36" r="5" fill="#A63A35" opacity=".6"/></svg>';
  }
  function drawCard(el, d) {
    if (!el) { return; }
    cardCss();
    var key = JSON.stringify(d); if (el.getAttribute('data-key') === key) { return; } el.setAttribute('data-key', key);
    var words = esc(d.t || ''), who = esc(d.who || ''), date = niceDate(d.d || stamp()), m = d.mp != null ? { p: d.mp, name: d.m } : moon(Date.parse(d.d) || Date.now());
    var season = seasonWord(d.h, d.d), R = rng(hash(d.t || 'x'));
    var html = '';
    if (d.s === 'herb') {
      var pinnae = ''; for (var i = 0; i < 9; i++) { var y = 470 - i * 40, w = 50 - i * 4.5, sx = 112 + Math.sin(i * 0.6) * 5; pinnae += '<path class="pinna" style="animation-delay:' + (1 + i * 0.25).toFixed(2) + 's" d="M' + sx + ' ' + y + ' q-' + w + ' -10 -' + (w + 8) + ' -34 q' + (w * 0.6) + ' 6 ' + (w + 8) + ' 34 Z M' + sx + ' ' + y + ' q' + w + ' -12 ' + (w + 6) + ' -36 q-' + (w * 0.6) + ' 8 -' + (w + 6) + ' 36 Z" fill="#6E8F5A" opacity=".85"/>'; }
      html = '<div class="bc bc-herb" role="img" aria-label="A pressed-fern specimen card. I am becoming: ' + words + '">' +
        '<svg class="bg" viewBox="0 0 400 500" aria-hidden="true" preserveAspectRatio="none"><rect x="10" y="10" width="380" height="480" fill="none" stroke="#B9A584" stroke-width="1" stroke-dasharray="3 5"/>' +
        '<path class="frond" d="M112 490 C110 420 114 340 108 260 C102 190 122 130 112 92 C104 62 80 58 74 78 C68 96 90 104 96 90" fill="none" stroke="#4E6B3E" stroke-width="3.2" stroke-linecap="round"/>' + pinnae +
        '<rect x="70" y="300" width="70" height="20" fill="#E8C77A" opacity=".55" transform="rotate(-12 105 310)"/><rect x="80" y="448" width="64" height="18" fill="#9FD3DC" opacity=".5" transform="rotate(9 112 457)"/></svg>' +
        '<div class="in"><div class="k">I am becoming…</div><div class="words">' + words + '</div></div>' +
        '<div class="label"><b>Specimen of becoming</b>' + (who ? '<span><i>Found beside</i>' + who + '</span>' : '') + '<span><i>Collected</i>' + esc(date) + '</span><span><i>Moon</i>' + esc(m.name) + '</span><span><i>Season</i>' + esc(season) + '</span><span><i>Status</i>unfolding</span></div>' +
        '</div>';
    } else if (d.s === 'seal') {
      html = '<div class="bc bc-seal' + (d.open ? ' open' : '') + '">' +
        '<p class="hint">' + (d.hint || 'A letter, sealed by Raven. Break the seal.') + '</p>' +
        '<div class="back"></div>' +
        '<div class="letter" role="img" aria-label="A letter from Raven. I am becoming: ' + words + '"><div class="rim"></div><div class="feather">' + featherSvg('#2A2F4A') + '</div><div class="in"><div class="k">I am becoming…</div><div class="words">' + words + '</div></div><div class="sig">Sealed at the turning of the year · ' + esc(date) + ' · Moon: ' + esc(m.name) + '</div></div>' +
        '<div class="env"></div>' +
        '<div class="flap"><svg viewBox="0 0 100 46" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 L100 0 L50 46 Z" fill="#33406E"/><path d="M0 0 L50 46 L100 0" fill="none" stroke="#4A5890" stroke-width=".6"/></svg></div>' +
        '<button type="button" class="wax" aria-label="Break Raven’s wax seal and open the letter">' + waxSvg(hash(d.t || 'x')) + '</button>' +
        '<div class="for">For you, from the turning of the year</div>' +
        '</div>';
    } else {
      var stars = ''; for (var j = 0; j < 46; j++) { stars += '<circle cx="' + (R() * 300).toFixed(1) + '" cy="' + (R() * 400).toFixed(1) + '" r="' + (R() * 1.1 + 0.3).toFixed(2) + '" fill="#F5EEE1" opacity="' + (R() * 0.6 + 0.2).toFixed(2) + '"/>'; }
      var arc = ''; for (var k = 0; k < 8; k++) { var a = Math.PI * (0.92 - k * 0.12), cx = 150 + Math.cos(a) * 112, cy = 118 - Math.sin(a) * 60, pp = k / 8, near = Math.abs(((m.p - pp + 1.5) % 1) - 0.5) < 0.0625; var cid = 'bca' + k + '_' + (hash(d.t || 'x') % 9999); arc += '<clipPath id="' + cid + '"><path d="' + moonPath(pp || 0.001, cx, cy, 6.2) + '"/></clipPath><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="7" fill="#2B2F66"/><g opacity="' + (near ? 1 : 0.7) + '">' + moonImg(cx, cy, 6.2, 0.5) + moonImg(cx, cy, 6.2, 1, cid) + '</g><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="7" fill="none" stroke="' + (near ? '#E8C77A' : 'rgba(201,214,224,.35)') + '" stroke-width="' + (near ? 1.6 : 0.8) + '"/>'; }
      html = '<div class="bc bc-moon" role="img" aria-label="A night card with Moon ' + esc(m.name) + '. I am becoming: ' + words + '">' +
        '<svg class="bg" viewBox="0 0 300 400" aria-hidden="true" preserveAspectRatio="none">' + stars +
        '<defs><radialGradient id="bcg' + (hash(d.t || 'x') % 9999) + '"><stop offset="0" stop-color="#F3E6C4" stop-opacity=".55"/><stop offset=".55" stop-color="#E8C77A" stop-opacity=".18"/><stop offset="1" stop-color="#E8C77A" stop-opacity="0"/></radialGradient></defs><circle class="glow" cx="150" cy="96" r="70" fill="url(#bcg' + (hash(d.t || 'x') % 9999) + ')"/><clipPath id="bcm' + (hash(d.t || 'x') % 9999) + '"><path d="' + moonPath(m.p || 0.001, 150, 96, 33) + '"/></clipPath><circle cx="150" cy="96" r="34" fill="#22265A"/>' + moonImg(150, 96, 33, 0.5) + moonImg(150, 96, 33, 1, 'bcm' + (hash(d.t || 'x') % 9999)) + arc +
        '<g class="tide2" opacity=".45"><path d="M-40 352 C10 340 50 364 100 352 S190 340 240 352 S320 364 360 350 L360 420 L-40 420 Z" fill="#3B5C8C"/></g>' +
        '<g class="tide"><path d="M-40 364 C10 352 60 376 110 364 S200 352 250 364 S330 376 360 362 L360 420 L-40 420 Z" fill="#24406B"/></g></svg>' +
        '<div class="in"><div class="k">I am becoming…</div><div class="words">' + words + '</div></div>' +
        '<div class="foot">' + esc(date) + ' · Moon: ' + esc(m.name) + ' · ' + esc(season) + (who ? ' · beside ' + who : '') + '</div></div>';
    }
    el.innerHTML = html;
    var wax = el.querySelector('.wax'); if (wax) { wax.addEventListener('click', function () { var c = el.querySelector('.bc-seal'); if (c) { c.classList.add('open'); } var l = el.querySelector('.letter'); if (l) { l.setAttribute('tabindex', '-1'); setTimeout(function () { try { l.focus(); } catch (e) {} }, 1600); } }); }
  }
  // A card can travel: its words ride inside the link itself, and nothing is stored anywhere else.
  function b64e(o) { try { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); } catch (e) { return ''; } }
  function b64d(t) { try { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) { t += '='; } return JSON.parse(decodeURIComponent(escape(atob(t)))); } catch (e) { return null; } }
  function cardLink(d) { return 'https://relationalriver.org/becoming-quest#card=' + b64e({ t: d.t, s: d.s, w: d.who || '', d: d.d, h: d.h || 'n' }); }
  function cardFromHash() { var m = /[#&]card=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) { return null; } var o = b64d(m[1]); if (!o || !o.t) { return null; } return { t: String(o.t).slice(0, 1200), s: ['moon', 'herb', 'seal'].indexOf(o.s) >= 0 ? o.s : 'moon', who: String(o.w || '').slice(0, 120), d: String(o.d || ''), h: o.h === 's' ? 's' : 'n' }; }

  // ---- Raven's feather, hidden on Moon's page during a Ripple ----
  function featherHunt() {
    var s = state(), r = obj(s.rq);
    if (!open() || !r.started || r.found || here() !== '/moon') { return; }
    addCss();
    var st = document.createElement('style');
    st.textContent = '.rq-feather{position:fixed;z-index:54;right:10px;top:42%;width:44px;height:96px;border:none;background:none;padding:0;cursor:pointer;animation:rqglint 3.5s ease-in-out infinite;filter:drop-shadow(0 0 6px rgba(232,199,122,.55))}.rq-feather svg{width:100%;height:100%}.rq-feather:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}@keyframes rqglint{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(6deg) translateY(-4px)}}@media (prefers-reduced-motion: reduce){.rq-feather{animation:none}}';
    document.head.appendChild(st);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'rq-feather'; b.setAttribute('aria-label', 'A Raven feather, resting here'); b.innerHTML = featherSvg('#E8C77A');
    b.addEventListener('click', function () {
      rqFound(); b.remove(); close(); lastFocus = document.activeElement;
      note = document.createElement('div'); note.className = 'tq-note'; note.setAttribute('role', 'dialog'); note.setAttribute('aria-label', 'You found Raven’s feather');
      note.innerHTML = '<p class="k">The Becoming Quest · a Ripple</p><p class="q">You found my feather. Moon is never the same two nights running, and still keeps faith with the tides. Becoming can be like that.</p><p class="s">Your second feather is gathered.</p><div class="row"><a href="/becoming-quest" style="font-weight:600">Back to your Ripple</a><button type="button" data-tq="close">Stay with Moon a while</button></div>';
      document.body.appendChild(note); document.addEventListener('keydown', onKey);
      note.querySelector('[data-tq="close"]').addEventListener('click', close);
      setTimeout(function () { var a = note && note.querySelector('a'); if (a) { try { a.focus(); } catch (e) {} } }, 30);
    });
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', function () { setTimeout(featherHunt, 1200); }); } else { setTimeout(featherHunt, 1200); }

  // ---- Question sets for groups: each context has a gentle and a deeper question at every water ----
  var CONTEXTS = {
    classroom: { name: 'Classroom', who: 'students aged 11 to 18', q: {
      source: ['Every river starts small. What is one small thing you’ve started this term, or want to?', 'Think of something you care about that began as a tiny idea. How did it grow, and who helped it?'],
      springs: ['Look around your school grounds. Where is something new coming up, a plant, a puddle, an idea?', 'What have you learned recently that keeps bubbling up in your thoughts? Why do you think it stuck?'],
      groundwater: ['Under the ground, roots and fungi share food. Who quietly helps you, without you always noticing?', 'What hidden things keep your school or town going? Who or what would we miss if they stopped?'],
      lakes: ['A still lake reflects the sky. Who helps you feel like yourself?', 'When people in your class disagree, what helps everyone still belong?'],
      ocean: ['Every river joins the sea. What bigger group or place do you feel part of?', 'How might something you do today ripple out to people and Beings you will never meet?'],
      well: ['Trees drop their leaves to rest. What could you let go of this week to feel lighter?', 'What is a habit or worry you’re ready to put down? Who could help you?'],
      moon: ['Moon changes shape every night. How have you changed since last year?', 'Moon follows a rhythm. What rhythm in your life feels good, and what would you change?']
    } },
    campus: { name: 'University or college', who: 'students and staff in higher education', q: {
      source: ['What first drew you to what you study? What is still stirring in that beginning?', 'Trace your discipline back to its sources. What assumptions about people and the rest of nature flow from there?'],
      springs: ['Where on or near campus is something of a kinder future already surfacing?', 'Which older or marginalized knowledges are resurfacing in your field, and how is your field receiving them?'],
      groundwater: ['Which unseen relationships hold up your learning: people, places, Beings?', 'What would your field look like if it measured success by the health of relationships rather than output?'],
      lakes: ['Who helps you think more clearly, and whose thinking are you helping?', 'Where does your learning community hold disagreement well, and where does it break down?'],
      ocean: ['What larger becoming is your study part of?', 'How might your work feed a regenerative culture beyond the university, rather than only within it?'],
      well: ['What could you set down to make room for real curiosity this term?', 'Which habits of your discipline might need composting for something more relational to grow?'],
      moon: ['What rhythm of study and rest feels true to you?', 'How might your work keep time with the seasons and with the communities it serves?']
    } },
    team: { name: 'Workplace team', who: 'colleagues in a business or organization', q: {
      source: ['What first drew you to this work? What is still alive in that beginning?', 'What is the source of value in your organization, and what does it draw on that it doesn’t yet thank?'],
      springs: ['Where in your work is something of a kinder way of working already bubbling up?', 'Which quiet practices in your team deserve to surface and spread?'],
      groundwater: ['Which colleagues, places or Beings quietly hold your work up?', 'Which relationships, in your team, your supply chain or your place, carry more than their share? How could you tend them?'],
      lakes: ['When does your team feel most like itself?', 'Where are you holding a real tension as a team, and what could it teach you about belonging?'],
      ocean: ['What larger becoming is your work part of?', 'How could your organization belong to its place and the wider living world, without taking it over?'],
      well: ['What could you set down to make room for what matters most?', 'Which old story about growth or success is your organization ready to compost?'],
      moon: ['What rhythm of work and rest would help you flourish?', 'How might your organization keep time with the living world, its seasons, cycles and limits?']
    } },
    faith: { name: 'Faith community or retreat', who: 'a congregation, sangha, circle or retreat group', q: {
      source: ['Where does your sense of the sacred first begin to flow?', 'Which roots of your tradition speak most of belonging to the living world? Which have been neglected?'],
      springs: ['Where is grace, or wonder, surfacing in your life this season?', 'Which old teachings are rising again in your community, and how are you receiving them?'],
      groundwater: ['Who quietly sustains your spiritual life, among people and the rest of creation?', 'What unseen relationships hold your community together? How do you honor them?'],
      lakes: ['Who helps you become more fully yourself?', 'Where is your community holding difference or grief together, and what is it teaching you?'],
      ocean: ['What larger mystery do you feel part of?', 'How might your community belong to its place and its watershed as part of its practice?'],
      well: ['What might you lay down, to make room for what is being born?', 'What would your tradition invite you to release, so that something more alive can grow?'],
      moon: ['Where are you in your own season of the soul?', 'How might your community’s rhythms of prayer, practice or gathering keep time with the turning Earth?']
    } },
    council: { name: 'Council or community', who: 'councillors, officers and residents', q: {
      source: ['Where does your local river or water begin? Have you ever visited it?', 'What are the sources your community depends on, water, food, care, and who looks after them?'],
      springs: ['Where in your place is something hopeful already springing up?', 'Which community efforts deserve more support, recognition or room to grow?'],
      groundwater: ['Which quiet relationships keep your place well?', 'What would change if your decisions counted the health of rivers, soils and neighbors as real outcomes?'],
      lakes: ['Who gathers in your place, and who is missing from the circle?', 'Where are people in your place holding real disagreement, and what helps them still belong together?'],
      ocean: ['How does your place flow into larger places, downstream and beyond?', 'What responsibilities does your community carry to the places downstream, and to the generations to come?'],
      well: ['What could your community set down, to make room for what’s needed now?', 'Which old ways of deciding might need to change for the living world to have a voice?'],
      moon: ['What rhythms of your place, tides, seasons, festivals, do people still keep?', 'How might your community’s calendar of decisions keep time with the life of its land and waters?']
    } }
  };
  function contextAsk(ctx, k, deep) { var c = CONTEXTS[ctx]; if (!c || !c.q[k]) { return null; } return c.q[k][deep ? 1 : 0]; }
  // ---- Group quests: the group's details travel inside the link, so nothing is stored on a server ----
  function groupFromHash() { var m = /[#&]group=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) { return null; } var o = b64d(m[1]); if (!o || !o.n) { return null; } var keys = STOPS.map(function (x) { return x.k; }); return { n: String(o.n).slice(0, 80), c: CONTEXTS[o.c] ? o.c : '', w: (Array.isArray(o.w) ? o.w : keys).filter(function (k) { return keys.indexOf(k) >= 0; }), f: String(o.f || '').slice(0, 80), o: String(o.o || '').slice(0, 40), e: String(o.e || '').slice(0, 40), p: String(o.p || '').slice(0, 120), d: o.d === 'deep' ? 'deep' : 'gentle', note: String(o.note || '').slice(0, 400) }; }
  function groupLink(g) { return 'https://relationalriver.org/becoming-quest#group=' + b64e(g); }
  function setGroup(g) { var s = state(); s.group = Object.assign({}, g, { at: stamp() }); if (!(s.depth && s.depth.v)) { s.depth = { v: g.d === 'deep' ? 'deep' : 'gentle', at: stamp() }; } save(s); return s; }
  function group() { return obj(state().group).n ? state().group : null; }
  function askFor(st) { var g = group(), deep = depth() === 'deep', cq = g && g.c ? contextAsk(g.c, st.k, deep) : null; return cq || (deep ? st.deep : st.ask); }

  // ---- Crossing in: a small threshold before choosing a path ----
  function cross() { var s = state(); if (!s.crossed) { s.crossed = stamp(); save(s); } return s; }

  // ---- The Moon Quest: Full Moon to Full Moon, five Moon moments (times worked out with astronomy-engine) ----
  var MOON_STOPS = [
    { k: 'full1', name: 'Full Moon', at: '2026-12-24T01:29:00Z', title: 'Harvest and release',
      practice: 'Go out and find Moon, round and bright. Name three things this year gave you, and one thing you are ready to let go of before the new calendar year.',
      ask: 'What are you thankful for, and what are you ready to set down?' },
    { k: 'last', name: 'Last quarter Moon', at: '2026-12-30T19:00:00Z', title: 'Letting go at the year\u2019s turn',
      practice: 'Moon is half lit and waning, rising late at night. At the turning of the calendar year, write the thing you are setting down on a scrap of paper, and return it to the earth, a fire or a stream.',
      ask: 'What did you set down, and how did it feel to let it go?' },
    { k: 'new', name: 'New Moon', at: '2027-01-07T20:25:00Z', title: 'Plant an intention',
      practice: 'Moon is dark and resting, close to Sun. In the dark, plant one intention for the month like a seed: small, alive, and yours.',
      ask: 'What intention are you planting?' },
    { k: 'first', name: 'First quarter Moon', at: '2027-01-15T20:35:00Z', title: 'Tend it',
      practice: 'Moon is half lit and growing, high in the evening sky. Do one small thing for your intention today, and one small kindness for a Being near you.',
      ask: 'What did you do, and who did you do it with?' },
    { k: 'full2', name: 'Full Moon', at: '2027-01-22T12:18:00Z', title: 'Return and celebrate',
      practice: 'Moon is full again, a whole cycle later. Go out, find Moon, and tell Moon what grew this month, aloud or silently. Then bring one thing back into your ordinary days.',
      ask: 'What grew this month, and what will you carry on with?' }
  ];
  function moonSeed(k, text) { var s = state(); s.moonq = obj(s.moonq); s.moonq[k] = { t: String(text || '').trim().slice(0, 1200), at: stamp() }; save(s); return s; }

  // ---- A becoming card as a picture, to save or share where friends are (drawn on a canvas, nothing sent) ----
  function cardPng(d, done) {
    try {
      var W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
      var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#231C4D'); g.addColorStop(0.55, '#0E2849'); g.addColorStop(1, '#174A5B'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      var R = rng(hash(d.t || 'x')); x.fillStyle = '#F5EEE1'; for (var i = 0; i < 140; i++) { x.globalAlpha = R() * 0.6 + 0.2; x.beginPath(); x.arc(R() * W, R() * H * 0.62, R() * 2.2 + 0.6, 0, Math.PI * 2); x.fill(); }
      x.globalAlpha = 1; var glow = x.createRadialGradient(W / 2, 300, 10, W / 2, 300, 260); glow.addColorStop(0, 'rgba(243,230,196,.55)'); glow.addColorStop(1, 'rgba(232,199,122,0)'); x.fillStyle = glow; x.fillRect(0, 0, W, 700);
      x.fillStyle = '#F3EBDA'; x.beginPath(); x.arc(W / 2, 300, 92, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#E8C77A'; x.font = 'italic 44px Georgia, serif'; x.textAlign = 'center'; x.fillText('I am becoming\u2026', W / 2, 560);
      x.fillStyle = '#F5EEE1'; x.font = '58px Georgia, serif';
      var words = String(d.t || '').split(/\s+/), line = '', y = 660, lines = [];
      words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (x.measureText(t).width > W - 200) { lines.push(line); line = w; } else { line = t; } }); if (line) { lines.push(line); }
      lines.slice(0, 8).forEach(function (l) { x.fillText(l, W / 2, y); y += 76; });
      x.fillStyle = 'rgba(245,238,225,.75)'; x.font = 'italic 32px Georgia, serif';
      x.fillText(niceDate(d.d || stamp()) + (d.who ? ' \u00b7 beside ' + d.who : ''), W / 2, H - 150);
      x.fillStyle = '#9FD3DC'; x.font = '34px Georgia, serif'; x.fillText('The Becoming Quest \u00b7 relationalriver.org', W / 2, H - 90);
      c.toBlob(function (b) { done(b); }, 'image/png');
    } catch (e) { done(null); }
  }
  function saveCardPicture(d, note) {
    cardPng(d, function (b) {
      if (!b) { note('That picture couldn\u2019t be made here. A screenshot works too.'); return; }
      var file = null; try { file = new File([b], 'becoming-card.png', { type: 'image/png' }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'A becoming card' }).then(function () { note('Shared. May it find them well.'); }, function () {});
        return;
      }
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'becoming-card.png'; document.body.appendChild(a); a.click(); a.remove();
      note('Saved as a picture.');
    });
  }

  window.RiverQuest = { cross: cross, moonStops: MOON_STOPS, moonSeed: moonSeed, saveCardPicture: saveCardPicture, open: open, round: ROUND, opens: OPENS, stops: STOPS, state: state, begun: begun, begin: begin, seed: seed, ripple: ripple, piece: piece, wished: wished, ask: ask, join: join, rqBeing: rqBeing, rqStart: rqStart, rqFound: rqFound, cardStyle: cardStyle, compass: compass, depth: depth, setDepth: setDepth, drawCard: drawCard, contexts: CONTEXTS, contextAsk: contextAsk, groupFromHash: groupFromHash, groupLink: groupLink, setGroup: setGroup, group: group, askFor: askFor, cardLink: cardLink, cardFromHash: cardFromHash, moon: moon };
})();
