/*
 * A quieter path through the River.
 *
 * Some waters hold faint signs, and the signs hold fragments. What you have drifted
 * through and what you have found is remembered only in this browser (and inside your
 * Boat, if you keep one), so that a path can open over time. Nothing is sent anywhere.
 *
 * This is a veil, not a lock: it asks for curiosity rather than keeping anyone out.
 */
(function () {
  'use strict';
  var KEY = 'rr.wyrd.v1', BKEY = 'rr.boat.v1';
  var DEEP = { '/well': 'well', '/groundwater': 'groundwater', '/moon': 'moon', '/eddies': 'eddies', '/waterfall': 'waterfall' };
  var ORDER = ['well', 'groundwater', 'moon', 'eddies', 'waterfall'];
  var FRAG = {
    well: 'Where the River forgets its name,',
    groundwater: 'beneath what all the maps agree on,',
    moon: 'a tide keeps time with what is not yet.',
    eddies: 'Bring no map. Bring a question you can carry.',
    waterfall: 'Then seek the mist at the River’s far edge, and when it asks what you know, answer as the mist would.'
  };
  var SPOT = { well: 0.97, groundwater: 0.55, moon: 0.5, eddies: 0.42, waterfall: 0.62 };
  // Each water keeps its sign in its own way, and each fragment murmurs toward the next.
  var MURMUR = {
    well: 'Groundwater rises slowly. Give it time.',
    groundwater: 'The Eddies remember those who return.',
    eddies: 'At the Waterfall, be still a while.',
    waterfall: 'Moon keeps her own hours.',
    moon: 'In the Well, go all the way down.'
  };
  var WORDS = ['no fragments yet', 'one of the five fragments', 'two of the five fragments', 'three of the five fragments', 'four of the five fragments', 'all five fragments'];

  function get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var WAKE = { 'The Well': 'well', 'Groundwater': 'groundwater', 'Moon': 'moon', 'Eddies': 'eddies', 'Waterfall': 'waterfall' };
  function boat() { var b = get(BKEY); return b && b.v === 1 ? b : null; }
  function obj(o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
  // The quiet path is kept in this browser and, if you keep one, in your Boat, so it follows you between devices.
  function state() {
    var s = get(KEY); if (!s || typeof s !== 'object') { s = {}; }
    s.drift = obj(s.drift); s.frags = obj(s.frags);
    var b = boat();
    if (b) {
      var w = obj(b.wyrd);
      ORDER.forEach(function (k) { var d = obj(w.drift)[k], f = obj(w.frags)[k]; if (d && !s.drift[k]) { s.drift[k] = d; } if (f && !s.frags[k]) { s.frags[k] = f; } });
      if (w.arrived && !s.arrived) { s.arrived = w.arrived; }
      if (w.stirred && !s.stirred) { s.stirred = w.stirred; }
      (Array.isArray(b.wake) ? b.wake : []).forEach(function (e) { var k = e && WAKE[e.w]; if (k && !s.drift[k]) { s.drift[k] = String(e.at || today()).slice(0, 10); } });
    }
    return s;
  }
  function save(s) {
    put(KEY, s);
    var b = boat(); if (!b) { return; }
    var w = obj(b.wyrd), changed = false, nd = obj(w.drift), nf = obj(w.frags);
    ORDER.forEach(function (k) { if (s.drift[k] && !nd[k]) { nd[k] = s.drift[k]; changed = true; } if (s.frags[k] && !nf[k]) { nf[k] = s.frags[k]; changed = true; } });
    if (s.stirred && !w.stirred) { w.stirred = s.stirred; changed = true; }
    if (!changed) { return; }
    w.drift = nd; w.frags = nf; b.wyrd = w; b.dirty = true; put(BKEY, b);
    // Quietly, without the Boat companion's pulse: this path is meant to stay hushed.
    var rb = window.RiverBoat; try { if (rb && rb.signedIn && rb.signedIn() && rb.sync) { setTimeout(function () { rb.sync().catch(function () {}); }, 800); } } catch (e) {}
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function here() { return (location.pathname || '').replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/'; }
  function still() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function held(s) { return ORDER.filter(function (k) { return s.frags[k]; }).length; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function arrived() { return !!state().arrived; }
  function markArrived() {
    var s = state(), day = today(); if (!s.arrived) { s.arrived = day; put(KEY, s); }
    var b = get(BKEY);
    if (b && b.v === 1 && !(b.wyrd && b.wyrd.arrived)) { b.wyrd = obj(b.wyrd); b.wyrd.arrived = day; b.dirty = true; put(BKEY, b); if (window.RiverBoat) { window.RiverBoat.touched(); } }
  }

  // ---- shared look ----
  var css = '' +
    '.wy-sign{position:fixed;z-index:45;width:62px;height:62px;padding:6px;border:none;background:transparent;cursor:pointer;opacity:0;transition:opacity 2.4s ease;border-radius:50%}' +
    '.wy-sign.here{opacity:.8}' +
    '.wy-sign.here:hover,.wy-sign.here:focus-visible{opacity:1}' +
    '.wy-sign.kept.here{opacity:.42}' +
    '.wy-sign svg{display:block;width:100%;height:100%;overflow:visible}' +
    '.wy-sign:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}' +
    '@keyframes wybreathe{0%,100%{opacity:.6}50%{opacity:1}}' +
    '.wy-sign.here:not(.kept):not(:hover):not(:focus-visible){animation:wybreathe 6s ease-in-out infinite}' +
    '.wy-stir{position:fixed;left:18px;bottom:18px;z-index:55;max-width:min(320px,calc(100vw - 120px));font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;font-size:16px;line-height:1.4;color:#EFE6D2;background:rgba(20,22,58,.88);border:1px solid rgba(232,199,122,.4);border-radius:16px 20px 14px 18px;padding:12px 16px;opacity:0;transition:opacity 1.6s ease}' +
    '.wy-stir.on{opacity:1}' +
    '@media (max-width: 759px){.wy-sign{width:50px;height:50px;padding:4px}.wy-stir{bottom:104px}}' +
    '@media (prefers-reduced-motion: reduce){.wy-sign,.wy-stir{transition:none}.wy-sign.here:not(.kept){animation:none}}' +
    '.wy-note{position:fixed;z-index:60;left:50%;bottom:24px;transform:translateX(-50%);width:min(460px,calc(100vw - 32px));box-sizing:border-box;background:#14163A;color:#EFE6D2;border:1px solid rgba(232,199,122,.35);border-radius:18px 24px 16px 22px;padding:22px 24px 18px;font-family:Jost,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.5)}' +
    '.wy-note .wy-k{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#E8C77A}' +
    '.wy-note .wy-f{margin:8px 0 10px;font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;font-size:20px;line-height:1.45}' +
    '.wy-note .wy-lines{margin:8px 0 12px;font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;font-size:17px;line-height:1.55}' +
    '.wy-note .wy-lines span{display:block}' +
    '.wy-note .wy-gap{opacity:.4}' +
    '.wy-note p{margin:0 0 10px;font-size:15px;line-height:1.5}' +
    '.wy-note input{font-family:Jost,sans-serif;font-size:16px;width:100%;box-sizing:border-box;padding:11px 13px;border-radius:12px 16px 10px 14px;border:1.5px solid rgba(239,230,210,.5);background:rgba(255,255,255,.06);color:#EFE6D2;margin:2px 0 10px}' +
    '.wy-note .wy-row{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}' +
    '.wy-note button{font-family:Jost,sans-serif;font-size:15px;min-height:44px;cursor:pointer;border-radius:12px 16px 10px 14px}' +
    '.wy-note .wy-go{background:#E8C77A;color:#14163A;border:none;padding:10px 18px;font-weight:600}' +
    '.wy-note .wy-soft{background:none;border:none;color:#EFE6D2;text-decoration:underline;padding:0 4px}' +
    '.wy-note button:focus-visible,.wy-note input:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}';
  function addCss() { if (document.getElementById('wy-css')) { return; } var st = document.createElement('style'); st.id = 'wy-css'; st.textContent = css; document.head.appendChild(st); }

  var GLYPH = '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="wyHalo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#E8C77A" stop-opacity="0.35"/><stop offset="1" stop-color="#E8C77A" stop-opacity="0"/></radialGradient></defs><circle cx="16" cy="17" r="16" fill="url(#wyHalo)"/><path d="M16 5 C 24 5, 28 11, 27 16 C 26 22, 20 25, 16 24 C 12 23, 10.5 19.5, 11.5 16.5 C 12.5 13.5, 15.5 12.5, 17.5 13.5 C 19.2 14.4, 19 16.4, 17.8 17.2" fill="none" stroke="#E8C77A" stroke-width="1.7" stroke-linecap="round"/><path d="M4 27 C 8 25, 12 29, 16 27 S 24 25, 28 27" fill="none" stroke="#9FD3DC" stroke-width="1.3" stroke-linecap="round"/></svg>';

  var note = null, lastFocus = null;
  function closeNote() { if (note) { note.remove(); note = null; document.removeEventListener('keydown', onKey); if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} } } }
  function onKey(e) { if (e.key === 'Escape') { closeNote(); } }
  function openNote(html, label) {
    addCss(); closeNote(); lastFocus = document.activeElement;
    note = document.createElement('div'); note.className = 'wy-note'; note.setAttribute('role', 'dialog'); note.setAttribute('aria-label', label || 'A note');
    note.innerHTML = html; document.body.appendChild(note); document.addEventListener('keydown', onKey);
    var first = note.querySelector('input, .wy-go, button'); if (first) { setTimeout(function () { try { first.focus(); } catch (e) {} }, 30); }
    note.querySelectorAll('[data-wy-close]').forEach(function (b) { b.addEventListener('click', closeNote); });
    return note;
  }

  // ---- signs on the deeper waters ----
  // A sign rests at the edge of the screen, in view wherever you are on the page.
  function placeSign(btn, frac) {
    var main = document.querySelector('main'), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var right = main ? main.getBoundingClientRect().right : vw;
    var left = vw - right > 80 ? right + 14 : vw < 760 ? 0 : vw - 70;
    btn.style.top = Math.round(vh * (0.3 + frac * 0.25)) + 'px'; btn.style.left = Math.round(left) + 'px';
  }
  function showFragment(name) {
    var s = state(), n = held(s);
    openNote('<div class="wy-k">A fragment, drifting</div><div class="wy-f">' + esc(FRAG[name]) + '</div>' +
      '<p>You carry ' + WORDS[n] + '.' + (n === 5 ? ' Read together, they might point somewhere.' : '') + '</p>' +
      (n < 5 ? '<p style="font-style:italic;color:#C9D6E0">A murmur, under the water: ' + esc(MURMUR[name]) + '</p>' : '') +
      '<div class="wy-row"><button class="wy-go" data-wy-close>Fold it away</button></div>', 'A fragment');
  }
  function stir(words) {
    addCss();
    var el = document.createElement('div'); el.className = 'wy-stir'; el.setAttribute('role', 'status');
    el.textContent = words || 'Something stirs at the edge of things.';
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('on'); }, 1200);
    setTimeout(function () { el.classList.remove('on'); }, 9000);
    setTimeout(function () { el.remove(); }, 11000);
  }
  function visible() { return document.visibilityState !== 'hidden'; }
  // How each water keeps its sign: go all the way down, give it time, return, be still, or come in Moon's hours.
  function watchFor(name, s, reveal) {
    var lastVisit = s.seen && s.seen[name];
    if (name === 'well') {
      var deep = function () { var d = document.documentElement; if (window.scrollY + window.innerHeight >= d.scrollHeight - 160) { window.removeEventListener('scroll', deep); reveal(); } };
      window.addEventListener('scroll', deep, { passive: true }); setTimeout(deep, 1500);
    } else if (name === 'groundwater') {
      var waited = 0, seep = setInterval(function () { if (visible()) { waited += 1; } if (waited >= 25) { clearInterval(seep); reveal(); } }, 1000);
    } else if (name === 'moon') {
      var hr = new Date().getHours(); if (hr >= 18 || hr < 6) { setTimeout(reveal, 1500); }
    } else if (name === 'eddies') {
      if (lastVisit && Date.now() - lastVisit >= 20 * 60 * 1000) { setTimeout(reveal, 1500); }
    } else if (name === 'waterfall') {
      var still = 0, reset = function () { still = 0; };
      window.addEventListener('scroll', reset, { passive: true }); window.addEventListener('touchmove', reset, { passive: true });
      var calm = setInterval(function () { if (visible()) { still += 1; } if (still >= 12) { clearInterval(calm); window.removeEventListener('scroll', reset); window.removeEventListener('touchmove', reset); reveal(); } }, 1000);
    }
  }
  function signs() {
    var s = state(), name = DEEP[here()]; if (!name) { return; }
    var before = Object.keys(s.drift).length;
    if (!s.drift[name]) { s.drift[name] = today(); }
    s.seen = s.seen && typeof s.seen === 'object' ? s.seen : {};
    var lastSeen = s.seen[name];
    var awake = Object.keys(s.drift).length >= 3;
    var firstStir = awake && !s.stirred;
    if (firstStir) { s.stirred = today(); }
    s.seen[name] = Date.now();
    save(s);
    if (!awake) { return; }
    if (firstStir) { stir('Something stirs at the edge of things. Look to the edge of your screen.'); }
    addCss();
    var btn = document.createElement('button');
    btn.className = 'wy-sign' + (s.frags[name] ? ' kept' : ''); btn.type = 'button';
    btn.setAttribute('aria-label', 'A faint sign'); btn.innerHTML = GLYPH;
    btn.addEventListener('click', function () {
      var st = state(); if (!st.frags[name]) { st.frags[name] = today(); save(st); btn.classList.add('kept'); }
      showFragment(name);
    });
    var shown = false;
    var reveal = function () {
      if (shown) { return; } shown = true; document.body.appendChild(btn); tick(); setTimeout(function () { btn.classList.add('here'); }, 60);
      if (!state().frags[name] && !firstStir) { setTimeout(function () { stir(vwNow() < 760 ? 'A faint sign has surfaced at the left edge of your screen.' : 'A faint sign has surfaced at the edge of the page.'); }, 900); }
    };
    var vwNow = function () { return document.documentElement.clientWidth; };
    var frac = SPOT[name];
    var tick = function () { if (shown) { placeSign(btn, frac); } };
    setInterval(tick, 2500); window.addEventListener('resize', tick);
    // A fragment already gathered stays findable; otherwise the water asks its own small thing of you.
    if (s.frags[name] || held(s) === 0) { setTimeout(reveal, s.frags[name] ? 1200 : 2400); } else { watchFor(name, { seen: { eddies: lastSeen, well: lastSeen, groundwater: lastSeen, moon: lastSeen, waterfall: lastSeen } }, reveal); }
  }

  // ---- the mist at the River's far edge ----
  var tries = 0;
  var NOTYET = ['The mist thickens. Perhaps you know too much.', 'The mist curls around your answer, and lets it go.', 'Fog has never been impressed by certainty.', 'The mist waits. It is very good at waiting.'];
  function accepts(a) {
    a = String(a || '').trim().toLowerCase().replace(/[’']/g, '');
    if (!a) { return false; }
    if (/^[?.…\s]+$/.test(a)) { return true; }
    return /(dont know|do not know|dunno|not know|no idea|unknow|nothing|not yet|who knows|nobody knows|no one knows|noone knows|mystery|not sure|unsure|uncertain|i wonder|wonder|silence|listen)/.test(a);
  }
  function through() {
    markArrived();
    try { sessionStorage.setItem('rr.wyrd.through', '1'); } catch (e) {}
    location.href = '/wyrdos-bay';
  }
  function atMist() {
    if (arrived()) { through(); return; }
    var s = state(), n = held(s);
    if (n === 0) {
      var drifted = ORDER.filter(function (k) { return s.drift[k]; }).length;
      var hint = drifted < 3
        ? 'Some waters run deeper than others: a well, the water beneath, a tide-keeper, a turning place, a fall. Drift through a few of them, and listen at their edges.'
        : 'Something has already stirred for you. Return to the deeper waters, and look to the edges of the page for a faint sign.';
      openNote('<p class="wy-f" style="font-size:18px">Only the sound of water, and something just out of hearing.</p><p style="font-style:italic;color:#C9D6E0">' + hint + '</p><div class="wy-row"><button class="wy-soft" data-wy-close>Drift on</button></div>', 'Mist');
      return;
    }
    var lines = ORDER.map(function (k) { return s.frags[k] ? '<span>' + esc(FRAG[k]) + '</span>' : '<span class="wy-gap">…</span>'; }).join('');
    if (n < 5) {
      openNote('<div class="wy-k">The mist</div><div class="wy-lines">' + lines + '</div><p>The mist stirs, but you hear only part of what it is saying. Each fragment you carry murmurs where the next one waits.</p><div class="wy-row"><button class="wy-soft" data-wy-close>Drift on</button></div>', 'Mist');
      return;
    }
    var el = openNote('<div class="wy-k">The mist</div><div class="wy-lines">' + lines + '</div>' +
      '<label for="wy-ans" style="display:block;font-size:16px;margin-bottom:4px">The mist asks: <i>what do you know?</i></label>' +
      '<input id="wy-ans" autocomplete="off" maxlength="120">' +
      '<p class="wy-reply" aria-live="polite" style="min-height:1.5em;font-style:italic"></p>' +
      '<div class="wy-row"><button class="wy-go wy-answer">Answer</button><button class="wy-soft" data-wy-close>Not now</button></div>', 'The mist asks a question');
    var input = el.querySelector('#wy-ans'), reply = el.querySelector('.wy-reply'), go = el.querySelector('.wy-answer');
    var answer = function () {
      if (accepts(input.value)) {
        reply.textContent = 'The mist opens. Somewhere ahead, a lantern.';
        go.textContent = 'Go through'; go.onclick = through; input.disabled = true; try { go.focus(); } catch (e) {}
        return;
      }
      reply.textContent = NOTYET[tries % NOTYET.length] + (tries >= 2 ? ' What would a mist say, if asked what it knows?' : '');
      tries += 1;
    };
    go.onclick = answer;
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.onclick(); } });
  }

  window.RiverWyrd = { arrived: arrived, atMist: atMist, markArrived: markArrived, still: still };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', signs); } else { signs(); }
})();
