/*
 * A quieter path through the River.
 *
 * Some waters hold faint signs, and the signs hold fragments. The signs only surface for
 * those who seek them: someone who has touched the mist at the River's far edge, or who
 * arrived by an invitation scroll. Everyone else simply drifts by. What you have drifted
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
    well: 'In the Well, the old weavers spin a thread that has no end,',
    groundwater: 'under the roots, where every map goes quiet and the stones keep listening,',
    moon: 'a tide turns that Moon has not yet told the sea about.',
    eddies: 'Turn back once, the way water does. Bring a question; let it bring you.',
    waterfall: 'At the edge where even the River forgets its name, the mist wonders what you know. Answer as fog would: softly, and without edges.'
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
  // When a seeker asks the mist for help, it answers in small steps: hints, then a riddle, and plain words only if asked.
  var NEXT = { well: 'groundwater', groundwater: 'eddies', eddies: 'waterfall', waterfall: 'moon', moon: 'well' };
  var NAME = { well: 'the Well', groundwater: 'Groundwater', moon: 'Moon', eddies: 'the Eddies', waterfall: 'the Waterfall' };
  var PLAIN = {
    well: 'In the Well, scroll all the way to the bottom of the page.',
    groundwater: 'At Groundwater, stay with the page for about half a minute.',
    moon: 'Visit Moon in the evening or at night, between six and six.',
    eddies: 'Visit the Eddies, then come back again after twenty minutes or more.',
    waterfall: 'At the Waterfall, rest on the page for a few moments without scrolling.'
  };
  // The third step is a gentle riddle; plain words wait behind it for anyone who still wants them.
  var RIDDLE = {
    well: 'A well keeps what it knows at the very bottom. Go all the way down, and wait there.',
    groundwater: 'The water beneath moves slowly. Stay with it longer than a glance, and not quite as long as a song.',
    moon: 'Moon keeps her own hours. Come to her once the sun has gone.',
    eddies: 'An eddy turns back on itself. Visit, wander off a while, then turn back.',
    waterfall: 'Even a waterfall has a still pool beneath it. Come to rest there, and let your hands be still.'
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
      if (w.sought && !s.sought) { s.sought = w.sought; }
      ['quests', 'carried'].forEach(function (g) { var from = obj(w[g]); s[g] = obj(s[g]); Object.keys(from).forEach(function (k) { if (!s[g][k]) { s[g][k] = from[k]; } }); });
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
    if (s.sought && !w.sought) { w.sought = s.sought; changed = true; }
    ['quests', 'carried'].forEach(function (g) { var mine = obj(s[g]), theirs = obj(w[g]); Object.keys(mine).forEach(function (k) { if (!theirs[k]) { theirs[k] = mine[k]; changed = true; } }); w[g] = theirs; });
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
    '@keyframes wyshimmer{0%{opacity:0;filter:drop-shadow(0 0 0 rgba(232,199,122,0))}30%{opacity:1;filter:drop-shadow(0 0 10px rgba(232,199,122,.9))}60%{opacity:.5}100%{opacity:.8;filter:drop-shadow(0 0 0 rgba(232,199,122,0))}}' +
    '.wy-sign.surfacing{animation:wyshimmer 2.6s ease-in-out 3 !important}' +
    '.wy-help{margin-top:10px;border-top:1px dashed rgba(201,214,224,.4);padding-top:8px}' +
    '.wy-help p{margin:6px 0;font-style:italic;color:#C9D6E0}' +
    '.wy-sign.here:not(.kept):not(:hover):not(:focus-visible){animation:wybreathe 6s ease-in-out infinite}' +
    '.wy-stir{position:fixed;left:18px;bottom:18px;z-index:55;max-width:min(320px,calc(100vw - 120px));font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;font-size:16px;line-height:1.4;color:#EFE6D2;background:rgba(20,22,58,.88);border:1px solid rgba(232,199,122,.4);border-radius:16px 20px 14px 18px;padding:12px 16px;opacity:0;transition:opacity 1.6s ease}' +
    '.wy-stir.on{opacity:1}' +
    '@media (max-width: 759px){.wy-sign{width:50px;height:50px;padding:4px}.wy-stir{bottom:104px}}' +
    '@media (prefers-reduced-motion: reduce){.wy-sign,.wy-stir{transition:none}.wy-sign.here:not(.kept),.wy-sign.surfacing{animation:none !important}}' +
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
    '.wy-note button:focus-visible,.wy-note input:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}' +
    '.wy-veil{position:relative;min-height:236px}' +
    '.wy-veil .wy-lines{transition:filter 3.2s ease,opacity 3.2s ease}' +
    '.wy-veil.fogged .wy-lines{filter:blur(7px);opacity:.28}' +
    '.wy-fog{position:absolute;inset:-10px -12px;border-radius:22px 28px 18px 26px;pointer-events:none;opacity:0;transition:opacity 3.2s ease;background:radial-gradient(60% 45% at 30% 35%,rgba(239,230,210,.46),rgba(239,230,210,0) 72%),radial-gradient(55% 50% at 72% 60%,rgba(201,214,224,.42),rgba(201,214,224,0) 72%),radial-gradient(80% 60% at 50% 100%,rgba(239,230,210,.34),rgba(239,230,210,0) 70%)}' +
    '.wy-veil.fogged .wy-fog{opacity:1;animation:wydrift 14s ease-in-out infinite alternate}' +
    '@keyframes wydrift{0%{background-position:0 0,0 0,0 0}100%{background-position:18px -6px,-14px 8px,6px -4px}}' +
    '.wy-q{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;opacity:0;visibility:hidden;transition:opacity 1.6s ease 1.4s,visibility 0s linear 3s}' +
    '.wy-veil.fogged .wy-q{opacity:1;visibility:visible;transition:opacity 1.6s ease 1.4s,visibility 0s}' +
    '.wy-q label{font-family:"Averia Serif Libre",Georgia,serif;font-size:19px;margin-bottom:8px;text-shadow:0 1px 8px rgba(20,22,58,.9)}' +
    '.wy-gather{font-size:13px !important;color:#C9D6E0}' +
    '@media (prefers-reduced-motion: reduce){.wy-veil .wy-lines,.wy-fog,.wy-q{transition:none !important}.wy-veil.fogged .wy-fog{animation:none}}';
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
      '<p>You carry ' + WORDS[n] + '.' + (n === 5 ? ' Read together, they might lead you back to where you first touched the mist.' : '') + '</p>' +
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
    var s = state();
    // An invitation scroll counts as seeking: whoever holds one has been asked to look.
    if (here() === '/scroll' && /[#&]s=/.test(location.hash || '') && !s.sought) { s.sought = today(); save(s); }
    var name = DEEP[here()]; if (!name) { return; }
    var before = Object.keys(s.drift).length;
    if (!s.drift[name]) { s.drift[name] = today(); }
    s.seen = s.seen && typeof s.seen === 'object' ? s.seen : {};
    var lastSeen = s.seen[name];
    // Only seekers ever meet the signs: everyone else drifts by without a trace.
    var awake = !!s.sought;
    s.seen[name] = Date.now();
    save(s);
    if (!awake) { return; }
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
      // A new sign says nothing: it simply shimmers as it surfaces.
      if (!state().frags[name]) { btn.classList.add('surfacing'); setTimeout(function () { btn.classList.remove('surfacing'); }, 8000); }
    };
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
    if (!s.sought) {
      // Touching the mist is the first act of seeking. From now on, the deeper waters may answer.
      s.sought = today(); save(s);
      openNote('<p class="wy-f" style="font-size:18px">Only the sound of water, and something just out of hearing.</p><p style="font-style:italic;color:#C9D6E0">For a moment, the mist seems to lean toward the River’s deeper waters.</p><div class="wy-row"><button class="wy-soft" data-wy-close>Drift on</button></div>', 'Mist');
      return;
    }
    if (n < 5) {
      var lines0 = ORDER.map(function (k) { return s.frags[k] ? '<span>' + esc(FRAG[k]) + '</span>' : '<span class="wy-gap">…</span>'; }).join('');
      var lead = n === 0 ? '<p class="wy-f" style="font-size:18px">Only the sound of water, and something just out of hearing.</p>' : '<div class="wy-k">The mist</div><div class="wy-lines">' + lines0 + '</div><p>The mist stirs, but you hear only part of what it is saying.</p>';
      var el0 = openNote(lead + '<div class="wy-help" aria-live="polite"></div><div class="wy-row"><button class="wy-soft wy-closer">Listen closer</button><button class="wy-soft" data-wy-close>Drift on</button></div>', 'Mist');
      helpLadder(el0, s);
      return;
    }
    var lines = ORDER.map(function (k) { return s.frags[k] ? '<span>' + esc(FRAG[k]) + '</span>' : '<span class="wy-gap">…</span>'; }).join('');
    // First the riddle, alone. After a while the mist drifts over the words, and its question rises out of the fog.
    var el = openNote('<div class="wy-k">The mist</div>' +
      '<div class="wy-veil"><div class="wy-lines">' + lines + '</div><div class="wy-fog" aria-hidden="true"></div>' +
      '<div class="wy-q" aria-hidden="true"><label for="wy-ans">The mist wonders, <i>what do you know?</i></label>' +
      '<input id="wy-ans" autocomplete="off" maxlength="120" tabindex="-1">' +
      '<p class="wy-reply" aria-live="polite" style="min-height:1.5em;font-style:italic"></p>' +
      '<div class="wy-row"><button class="wy-go wy-answer" tabindex="-1">Answer</button></div></div></div>' +
      '<p class="wy-gather" aria-live="polite">Read slowly. The mist is gathering.</p>' +
      '<div class="wy-row"><button class="wy-soft wy-toggle" style="display:none">Clear the mist, to read the words again</button><button class="wy-soft" data-wy-close>Not now</button></div>', 'The mist');
    var veil = el.querySelector('.wy-veil'), q = el.querySelector('.wy-q'), toggle = el.querySelector('.wy-toggle'), hint = el.querySelector('.wy-gather');
    var input = el.querySelector('#wy-ans'), reply = el.querySelector('.wy-reply'), go = el.querySelector('.wy-answer');
    var timer = null, myNote = el;
    var gather = function (focus) {
      if (note !== myNote) { return; }
      clearTimeout(timer); veil.classList.add('fogged');
      q.setAttribute('aria-hidden', 'false'); input.tabIndex = 0; go.tabIndex = 0;
      el.querySelector('.wy-lines').setAttribute('aria-hidden', 'true');
      toggle.style.display = '';
      hint.textContent = 'The mist has covered the words. It wonders something.';
      if (focus) { setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 1500); }
    };
    var clear = function () {
      clearTimeout(timer); veil.classList.remove('fogged');
      q.setAttribute('aria-hidden', 'true'); input.tabIndex = -1; go.tabIndex = -1;
      el.querySelector('.wy-lines').removeAttribute('aria-hidden');
      toggle.style.display = 'none';
      hint.textContent = 'The mist draws back for a while, so you can read again.';
      timer = setTimeout(function () { gather(false); }, 11000);
    };
    toggle.onclick = function () { clear(); try { el.querySelector('[data-wy-close]').focus({ preventScroll: true }); } catch (e) {} };
    timer = setTimeout(function () { gather(el.contains(document.activeElement)); }, 11000);
    setTimeout(function () { try { el.querySelector('[data-wy-close]').focus({ preventScroll: true }); } catch (e) {} }, 40);
    var answer = function () {
      if (accepts(input.value)) {
        reply.textContent = 'Well done, fellow traveler. Prepare to venture to a Bay that is, uh… a little Wyrd…';
        go.textContent = 'Go through'; go.onclick = through; input.disabled = true; clearTimeout(timer); toggle.style.display = 'none'; hint.textContent = ''; try { go.focus(); } catch (e) {}
        return;
      }
      reply.textContent = NOTYET[tries % NOTYET.length] + (tries >= 2 ? ' What would a mist say, if asked what it knows?' : '');
      tries += 1;
    };
    go.onclick = answer;
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.onclick(); } });
  }

  // Help, only when asked: a hint, a nearer hint, a riddle, and plain words for anyone still stumped.
  function helpLadder(el, s) {
    var box = el.querySelector('.wy-help'), btn = el.querySelector('.wy-closer'); if (!box || !btn) { return; }
    var target = 'eddies';
    if (held(s) > 0) { ORDER.some(function (k) { if (s.frags[k] && !s.frags[NEXT[k]]) { target = NEXT[k]; return true; } return false; }); }
    var from = ORDER.filter(function (k) { return NEXT[k] === target && s.frags[k]; })[0];
    var steps = held(s) === 0 ? [
      'Signs surface only in the River’s deeper waters, at the very edge of the screen, and only for those who are listening.',
      'Some waters run deeper than others: a well, the water beneath, a tide-keeper, a turning place, a fall.',
      'Where water turns back on itself, begin. Keep an eye on the edges.',
      'Begin with the Eddies. Open them, and watch the edge of your screen for a faint spiral.'
    ] : [
      from ? 'Listen again to what your last fragment murmured: “' + MURMUR[from] + '”' : 'Each fragment murmurs where the next one waits.',
      'The next sign waits in ' + NAME[target] + '. It asks one small thing of you before it surfaces.',
      RIDDLE[target],
      PLAIN[target]
    ];
    s.help = obj(s.help);
    var shown = Math.min(4, s.help[target] || 0);
    var draw = function () {
      box.innerHTML = steps.slice(0, shown).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
      btn.style.display = shown >= 4 ? 'none' : '';
      btn.textContent = shown === 0 ? 'Listen closer' : shown === 3 ? 'Say it plainly' : 'Closer still';
    };
    draw();
    btn.addEventListener('click', function () { shown = Math.min(4, shown + 1); var st = state(); st.help = obj(st.help); st.help[target] = shown; save(st); draw(); });
  }

  // ---- for the Bay itself: the saying, the day of arriving, and quests that unfold over time ----
  function saying() { return ORDER.map(function (k) { return FRAG[k]; }); }
  function arrivedOn() { return state().arrived || ''; }
  function questStarted(id) { return obj(state().quests)[id] || ''; }
  function questStart(id) { var s = state(); s.quests = obj(s.quests); if (!s.quests[id]) { s.quests[id] = new Date().toISOString(); save(s); } return s.quests[id]; }
  function carried(id) { return !!obj(state().carried)[id]; }
  function carry(id) { var s = state(); s.carried = obj(s.carried); if (!s.carried[id]) { s.carried[id] = today(); save(s); } }

  // Two quests are not kept in the Bay. They rest where newcomers are met, and only those who have found
  // the way ever see them. Nothing is counted: a quest is simply carried back, or left where it lies.
  var RESTING = {
    '/newcomer': ['ask-newcomer', 'Ask the newcomer what no one can answer', 'Bring a question you are living to an AI, and then to a tree, a river or the night sky. Listen for what each gives back, and what each cannot.'],
    '/driftline': ['rename-stranger', 'Find a truer word for a stranger', 'Choose a Being near you whom people call a weed, a pest or an alien, and keep company with them for a season, until a truer word arrives.']
  };
  function resting() {
    var r = RESTING[here()]; if (!r || !arrived()) { return; }
    addCss();
    var btn = document.createElement('button');
    btn.className = 'wy-sign' + (carried(r[0]) ? ' kept' : ''); btn.type = 'button';
    btn.setAttribute('aria-label', 'A faint sign: a quest for the Bay rests here'); btn.innerHTML = GLYPH;
    btn.addEventListener('click', function () {
      var has = carried(r[0]);
      var n = openNote('<div class="wy-k">A quest for the Bay rests here</div><div class="wy-f">' + esc(r[1]) + '</div><p>' + esc(r[2]) + '</p>' +
        '<div class="wy-row">' + (has ? '<a class="wy-go" style="text-decoration:none;display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box" href="/wyrdos-bay#quests">It waits for you in the Bay</a>' : '<button class="wy-go" data-wy-carry>Carry it back to the Bay</button>') + '<button class="wy-soft" data-wy-close>Leave it resting</button></div>', 'A quest for the Bay');
      var c = n.querySelector('[data-wy-carry]');
      if (c) { c.addEventListener('click', function () { carry(r[0]); btn.classList.add('kept'); closeNote(); stirWords('You carry a quest. It will be waiting in Wyrdos Bay.'); }); }
    });
    setTimeout(function () { document.body.appendChild(btn); placeSign(btn, 0.5); setTimeout(function () { btn.classList.add('here'); }, 60); }, 6000);
    setInterval(function () { placeSign(btn, 0.5); }, 2500);
  }
  function stirWords(words) {
    var el = document.createElement('div'); el.className = 'wy-stir'; el.setAttribute('role', 'status'); el.textContent = words;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('on'); }, 200); setTimeout(function () { el.classList.remove('on'); }, 7000); setTimeout(function () { el.remove(); }, 9000);
  }

  window.RiverWyrd = { arrived: arrived, atMist: atMist, markArrived: markArrived, still: still, saying: saying, arrivedOn: arrivedOn, questStarted: questStarted, questStart: questStart, carried: carried, carry: carry };
  var begin = function () { signs(); resting(); };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', begin); } else { begin(); }
})();
