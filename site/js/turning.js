/*
 * The Turning Quest: a seasonal quest on the Relational River, inspired by Thrutopia
 * (the idea came from Rupert Read; the Thrutopia Writing Masterclass is led by Manda Scott).
 *
 * Someone who begins the Voyage carries a route map with seven waters. At each of those
 * waters Raven leaves a question, and whatever they write (a "seed") is kept on their own
 * device, and in Your Boat if they have one (so it travels with them when signed in).
 * Nothing is sent anywhere else.
 *
 * RiverTurning = { open, round, stops, state, begun, begin, seed, postcard, piece, ask }
 */
(function () {
  'use strict';
  var KEY = 'rr.turning.v1', BKEY = 'rr.boat.v1';
  var ROUND = 'solstice-2026-12';
  var OPENS = [2026, 12, 21]; // local date on which this round opens
  var STOPS = [
    { k: 'source', name: 'Source', path: '/source', x: 10, y: 20, mx: 18, my: 8,
      ask: 'Begin within. What do you carry, from the people, places and Beings that made you, that a good future will need?',
      thanks: 'Grows from Thrutopia’s three connections: within ourselves, between people, and with the wider web of life.', tl: 'Thrutopia', th: 'https://thrutopia.life/' },
    { k: 'springs', name: 'Springs', path: '/springs', x: 26, y: 38, mx: 62, my: 18,
      ask: 'Every route map begins somewhere we would recognise today. Where, near you, is something of a kinder future already bubbling up?',
      thanks: 'Grows from Thrutopia’s route maps, which begin in a recognisable present.', tl: 'Thrutopia', th: 'https://thrutopia.life/' },
    { k: 'groundwater', name: 'Groundwater', path: '/groundwater', x: 20, y: 72, mx: 22, my: 32,
      ask: 'In a future we would be proud to leave behind, what counts as progress? What do people notice, and care for, instead of growth?',
      thanks: 'Grows from Accidental Gods #364, Reclaiming Progress, with Alex Randall of the Center for Humane Technology.', tl: 'Listen to the episode', th: 'https://accidentalgods.life/reclaiming-progress-with-alex-randall-of-the-center-for-humane-technology/' },
    { k: 'lakes', name: 'Lakes', path: '/lakes', x: 44, y: 58, mx: 66, my: 46,
      ask: 'Who gathers, and how are choices made together? Who else is listened to: a river, a forest, the children not yet born?',
      thanks: 'Grows from Thrutopia’s connection between people, in communities.', tl: 'Thrutopia', th: 'https://thrutopia.life/' },
    { k: 'ocean', name: 'Ocean', path: '/ocean', x: 62, y: 80, mx: 24, my: 60,
      ask: 'Picture one ordinary morning when the air, the water and the soil are clean. What do you hear first?',
      thanks: 'Grows from the baselines Thrutopia holds as non-negotiable: clean air, clean water, clean soil.', tl: 'Thrutopia', th: 'https://thrutopia.life/' },
    { k: 'well', name: 'The Well', path: '/well', x: 70, y: 40, mx: 64, my: 73,
      ask: 'Every turning asks for courage. Which fear became a teacher along the way, and what did it teach?',
      thanks: 'Grows from Accidental Gods, whose gatherings have explored honouring fear as a mentor.', tl: 'Accidental Gods', th: 'https://accidentalgods.life/' },
    { k: 'moon', name: 'Moon', path: '/moon', x: 86, y: 16, mx: 24, my: 86,
      ask: 'What year are you writing from, and what was the very first thing that went right?',
      thanks: 'Grows from Any Human Power, Manda Scott’s Thrutopian novel, which looks toward a future we could come through to.', tl: 'Manda Scott’s books', th: 'https://mandascott.co.uk/' }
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
    var pc = later(a.postcard, b.postcard); if (pc) { out.postcard = pc; }
    var pz = later(a.piece, b.piece); if (pz) { out.piece = pz; }
    return out;
  }
  function state() {
    var s = join(get(KEY), (obj(get(BKEY)).turning));
    return s;
  }
  function save(s) {
    put(KEY, s);
    var b = get(BKEY);
    if (b && b.v === 1) { b.turning = join(b.turning, s); b.dirty = true; put(BKEY, b); if (window.RiverBoat && window.RiverBoat.touched) { try { window.RiverBoat.touched(); } catch (e) {} } }
  }

  function previewing() {
    try { if (/[?&]turning=preview\b/.test(location.search)) { sessionStorage.setItem('rr.turning.preview', '1'); } return sessionStorage.getItem('rr.turning.preview') === '1'; } catch (e) { return false; }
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
  function postcard(text) { var s = state(); s.postcard = { t: String(text || '').slice(0, 1200), at: stamp() }; save(s); return s; }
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
      '@media (max-width:560px){.tq-pill{bottom:84px}}' +
      '@media print{.tq-pill,.tq-note{display:none}}';
    document.head.appendChild(st);
  }
  function close() { if (note) { note.remove(); note = null; document.removeEventListener('keydown', onKey); if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} } } }
  function onKey(e) { if (e.key === 'Escape') { close(); } }
  var RAVEN = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#232B47"/><path d="M9 25 Q14 14 24 13 Q31 13 33 17 L28 18 Q30 22 26 26 Q20 30 13 28 Z" fill="#0E1024"/><circle cx="27" cy="16" r="1.4" fill="#E8C77A"/></svg>';
  function ask(k) {
    var st = STOPS.filter(function (x) { return x.k === k; })[0]; if (!st) { return; }
    addCss(); close(); lastFocus = document.activeElement;
    var s = state(), had = s.seeds[k] && s.seeds[k].t ? s.seeds[k].t : '';
    var n = Object.keys(s.seeds).filter(function (q) { return s.seeds[q] && s.seeds[q].t; }).length;
    note = document.createElement('div'); note.className = 'tq-note'; note.setAttribute('role', 'dialog'); note.setAttribute('aria-modal', 'false'); note.setAttribute('aria-label', 'Raven’s question at ' + st.name);
    note.innerHTML = '<p class="k">The Turning Quest · ' + esc(st.name) + '</p>' +
      '<p class="s" style="margin:0">Raven, perched nearby:</p><p class="q">' + esc(st.ask) + '</p>' +
      '<p class="s">If you can, carry the question outside for a few minutes before you answer. A line is plenty. It stays on your device' + (get(BKEY) ? ', and in Your Boat' : '') + '.</p>' +
      '<label for="tq-seed" class="s" style="display:block;margin-bottom:4px">Your seed from ' + esc(st.name) + '</label>' +
      '<textarea id="tq-seed" maxlength="600" placeholder="A line, a noticing, a Being you met…">' + esc(had) + '</textarea>' +
      '<div class="row"><button type="button" class="solid" data-tq="keep">Gather this seed</button><button type="button" data-tq="close">Not now</button><a href="/turning-quest">Your route map</a></div>' +
      '<p class="s tq-said" role="status" aria-live="polite" style="margin:8px 0 0">' + (n ? n + ' of 7 seeds gathered so far.' : '') + '</p>' +
      '<p class="s" style="margin:6px 0 0;font-size:13px">' + esc(st.thanks) + ' <a href="' + esc(st.th) + '" target="_blank" rel="noopener">' + esc(st.tl) + '</a></p>';
    document.body.appendChild(note); document.addEventListener('keydown', onKey);
    var ta = note.querySelector('textarea'); setTimeout(function () { try { ta.focus(); } catch (e) {} }, 30);
    note.querySelector('[data-tq="close"]').addEventListener('click', close);
    note.querySelector('[data-tq="keep"]').addEventListener('click', function () {
      var s2 = seed(k, ta.value), m = Object.keys(s2.seeds).filter(function (q) { return s2.seeds[q] && s2.seeds[q].t; }).length;
      var said = note.querySelector('.tq-said');
      said.textContent = ta.value.trim() ? (m >= 7 ? 'All seven seeds gathered. The treasure waits on your route map.' : 'Gathered. ' + m + ' of 7 seeds so far.') : 'Seed set aside.';
      pill(k);
    });
  }
  var pillEl = null;
  function pill(k) {
    var st = STOPS.filter(function (x) { return x.k === k; })[0]; if (!st) { return; }
    addCss(); var s = state(), has = s.seeds[k] && s.seeds[k].t;
    if (!pillEl) { pillEl = document.createElement('button'); pillEl.type = 'button'; pillEl.className = 'tq-pill'; pillEl.addEventListener('click', function () { ask(k); }); document.body.appendChild(pillEl); }
    pillEl.classList.toggle('got', !!has);
    pillEl.innerHTML = RAVEN + '<span>' + (has ? 'Your seed from ' + esc(st.name) + ' is gathered' : 'Raven has a question for your quest') + '</span>';
    pillEl.setAttribute('aria-label', has ? 'The Turning Quest: your seed from ' + st.name + ' is gathered. Open it' : 'The Turning Quest: Raven has a question for you at ' + st.name);
  }
  function wake() {
    if (!open() || !begun()) { return; }
    var p = here(), st = STOPS.filter(function (x) { return x.path === p; })[0];
    if (st) { pill(st.k); }
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', function () { setTimeout(wake, 900); }); } else { setTimeout(wake, 900); }

  window.RiverTurning = { open: open, round: ROUND, opens: OPENS, stops: STOPS, state: state, begun: begun, begin: begin, seed: seed, postcard: postcard, piece: piece, ask: ask, join: join };
})();
