/* Dawn chorus, shared: a few minutes of first light from ReBe collaborators, on the Streams page only.
   Collaborators choose in the ReBe app to share 2 to 3 minutes of a Dawn Chorus morning, with people's
   voices left out on the phone. This asks the Institute's account home (Supabase, EU) for the shared
   mornings and plays them in plain <audio> players. Nothing about the visitor is sent or kept.
   "I hear a voice" sends only that morning's id; the morning rests out of view until IRB has listened.
   If anything fails, or nothing has been shared yet, the section simply never appears. */
(function () {
  'use strict';
  var URL = 'https://xejsnwvqzijexnungonw.supabase.co';
  var KEY = 'sb_publishable_OEKhbWjd_qltl0Na6AR_pQ_A-Kzlgnn';
  var SHOW = 12;
  var BGS = ['#DCE6D2', '#FBF7EF', '#CFE1E4', '#F2D3BC', '#E6E2F2', '#F5EEE1'];

  var path = location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  if (path !== '/streams') { return; }
  if (!window.fetch || !document.querySelector) { return; }

  function call(rpc, body) {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 10000) : null;
    return fetch(URL + '/rest/v1/rpc/' + rpc, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctl ? ctl.signal : undefined
    }).then(function (res) {
      if (timer) { clearTimeout(timer); }
      return res.text().then(function (t) {
        if (!res.ok) { throw new Error('status ' + res.status); }
        try { return t ? JSON.parse(t) : null; } catch (e) { return null; }
      });
    }, function (e) { if (timer) { clearTimeout(timer); } throw e; });
  }

  function css() {
    if (document.getElementById('dc-css')) { return; }
    var st = document.createElement('style'); st.id = 'dc-css';
    st.textContent =
      '#dawn-chorus{display:flex;flex-direction:column;gap:14px;scroll-margin-top:24px}' +
      '#dawn-chorus .dc-k{font-size:14px;letter-spacing:0.12em;text-transform:uppercase;color:#EDEDED}' +
      '#dawn-chorus h2{margin:0;font-family:"Averia Serif Libre",Georgia,serif;font-weight:800;font-size:30px;letter-spacing:-0.02em;color:#EDEDED}' +
      '#dawn-chorus .dc-intro{margin:0;font-size:17px;line-height:1.55;max-width:760px;color:#EDEDED}' +
      '#dawn-chorus .dc-thanks{margin:0;font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;font-size:18px;line-height:1.5;color:#E8C77A;max-width:760px}' +
      '#dawn-chorus .dc-thanks:empty{display:none}' +
      '#dawn-chorus .dc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px;align-items:start;margin:0;padding:0;list-style:none}' +
      '#dawn-chorus .dc-card{padding:32px 26px 26px;display:flex;flex-direction:column;gap:6px;color:#2F2B28;font-family:Jost,sans-serif}' +
      '#dawn-chorus .dc-day{margin:0;font-family:"Averia Serif Libre",Georgia,serif;font-weight:800;font-size:19px;line-height:1.25}' +
      '#dawn-chorus .dc-meta{margin:0;font-size:15px;line-height:1.45;color:#3B3632}' +
      '#dawn-chorus audio{width:100%;min-height:44px;margin-top:6px}' +
      '#dawn-chorus .dc-voice{font-family:Jost,sans-serif;font-size:14px;font-style:italic;color:#2F2B28;background:none;border:none;padding:0 2px;min-height:44px;cursor:pointer;align-self:flex-start;text-decoration:underline;text-underline-offset:3px}' +
      '#dawn-chorus .dc-voice:hover{color:#3E3270}' +
      '#dawn-chorus .dc-voice[disabled]{cursor:default;opacity:.7}' +
      '#dawn-chorus .dc-miss{margin:0;font-size:14px;font-style:italic;line-height:1.4}' +
      '#dawn-chorus .dc-miss:empty{display:none}';
    (document.head || document.documentElement).appendChild(st);
  }

  // ---- Friendly words for when and how long ----
  // heard_at is an instant. When it carries the collaborator's own offset (not UTC), or a time zone
  // comes with it, the date and the time the morning began are shown as they were where it was heard.
  // Otherwise only the date is shown, in the visitor's own calendar.
  function whenOf(m) {
    var iso = String(m.heard_at || ''), d = new Date(iso);
    if (isNaN(d.getTime())) { return null; }
    var dayOpts = { weekday: 'long', day: 'numeric', month: 'long' };
    var timeOpts = { hour: 'numeric', minute: '2-digit' };
    var tz = typeof m.tz === 'string' && m.tz ? m.tz : (typeof m.time_zone === 'string' && m.time_zone ? m.time_zone : '');
    if (tz) {
      try {
        dayOpts.timeZone = tz; timeOpts.timeZone = tz;
        return { day: d.toLocaleDateString(undefined, dayOpts), time: d.toLocaleTimeString(undefined, timeOpts) };
      } catch (e) { delete dayOpts.timeZone; delete timeOpts.timeZone; }
    }
    var off = /([+-])(\d{2}):?(\d{2})$/.exec(iso);
    if (off && !(off[2] === '00' && off[3] === '00')) {
      // Wall-clock time where the morning was heard: shift by the offset and read it as UTC.
      var mins = (off[1] === '-' ? -1 : 1) * (parseInt(off[2], 10) * 60 + parseInt(off[3], 10));
      var wall = new Date(d.getTime() + mins * 60000);
      try {
        dayOpts.timeZone = 'UTC'; timeOpts.timeZone = 'UTC';
        return { day: wall.toLocaleDateString(undefined, dayOpts), time: wall.toLocaleTimeString(undefined, timeOpts) };
      } catch (e2) { delete dayOpts.timeZone; }
    }
    return { day: d.toLocaleDateString(undefined, dayOpts), time: '' };
  }
  function lengthOf(sec) {
    sec = Math.round(Number(sec) || 0);
    if (sec <= 0) { return ''; }
    var m = Math.floor(sec / 60), s = sec % 60;
    if (!m) { return s + ' s'; }
    return s ? m + ' min ' + s + ' s' : m + ' min';
  }
  function soundUrl(p) {
    return URL + '/storage/v1/object/public/dawn-chorus/' + String(p).split('/').map(encodeURIComponent).join('/');
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text) { n.textContent = text; }
    return n;
  }

  var section = null, mornings = [];

  function card(m, k) {
    var w = whenOf(m) || { day: 'A morning', time: '' };
    var li = el('li', 'dc-card torn ' + (k % 2 ? 'tr' : 'tl'));
    li.style.background = BGS[k % BGS.length];
    li.appendChild(el('h3', 'dc-day', w.day));
    var bits = [];
    if (w.time) { bits.push('Began at ' + w.time); }
    if (m.region) { bits.push(String(m.region)); }
    var len = lengthOf(m.seconds);
    if (len) { bits.push(len); }
    if (bits.length) { li.appendChild(el('p', 'dc-meta', bits.join(' · '))); }
    var au = document.createElement('audio');
    au.controls = true; au.preload = 'none'; au.src = soundUrl(m.audio_path);
    au.setAttribute('aria-label', 'Dawn chorus, ' + w.day + (m.region ? ', ' + m.region : ''));
    var miss = el('p', 'dc-miss'); miss.setAttribute('role', 'status');
    au.addEventListener('play', function () {
      // One morning at a time
      var all = section ? section.querySelectorAll('audio') : [];
      for (var i = 0; i < all.length; i++) { if (all[i] !== au) { try { all[i].pause(); } catch (e) {} } }
    });
    au.addEventListener('error', function () { miss.textContent = 'This morning can’t be heard just now.'; });
    li.appendChild(au);
    li.appendChild(miss);
    var b = el('button', 'dc-voice', 'I hear a voice');
    b.type = 'button';
    b.setAttribute('aria-label', 'I hear a person’s voice in the morning of ' + w.day);
    b.addEventListener('click', function () { voice(m, li, b, miss); });
    li.appendChild(b);
    return li;
  }

  function voice(m, li, b, miss) {
    if (b.disabled) { return; }
    b.disabled = true;
    try { var a = li.querySelector('audio'); if (a) { a.pause(); } } catch (e) {}
    call('hear_a_voice', { morning: String(m.id) }).then(function () {
      var thanks = section.querySelector('.dc-thanks');
      if (li.parentNode) { li.parentNode.removeChild(li); }
      thanks.textContent = 'Thank you. This morning is resting until someone from IRB has listened.';
      try { thanks.focus(); } catch (e) {}
      var grid = section.querySelector('.dc-grid');
      if (grid && !grid.children.length) { grid.parentNode.removeChild(grid); }
    }, function () {
      b.disabled = false;
      b.textContent = 'I hear a voice (try again)';
      miss.textContent = 'That didn’t reach IRB just now.';
    });
  }

  function build() {
    css();
    section = el('section');
    section.id = 'dawn-chorus';
    section.setAttribute('data-rr-keep', '');
    section.setAttribute('aria-labelledby', 'dawn-chorus-h');
    section.appendChild(el('div', 'dc-k', 'Mornings shared from ReBe'));
    var h = el('h2', '', 'Dawn chorus, shared'); h.id = 'dawn-chorus-h';
    section.appendChild(h);
    section.appendChild(el('p', 'dc-intro', 'A few minutes of first light, heard by ReBe collaborators around the world, as the Birds wake and sing. People’s voices are left out; if you hear one, let us know.'));
    var thanks = el('p', 'dc-thanks'); thanks.setAttribute('role', 'status'); thanks.setAttribute('tabindex', '-1');
    section.appendChild(thanks);
    var grid = el('ul', 'dc-grid');
    grid.setAttribute('aria-label', 'Shared mornings');
    for (var i = 0; i < mornings.length; i++) { grid.appendChild(card(mornings[i], i)); }
    section.appendChild(grid);
  }

  // The page is drawn by the River runtime; place the section just after the practice cards,
  // and put it back if a re-render ever leaves it out.
  function place() {
    if (!mornings.length) { return; }
    var cards = document.querySelector('.rr-root main > .cards');
    if (!cards || !cards.parentNode) { return; }
    if (!section) { build(); }
    if (section.parentNode !== cards.parentNode || section.previousElementSibling !== cards) {
      cards.parentNode.insertBefore(section, cards.nextSibling);
    }
    document.documentElement.classList.add('rr-dawn');
    if (location.hash === '#dawn-chorus' && !place.jumped) {
      place.jumped = true;
      try { section.scrollIntoView(); } catch (e) {}
    }
  }

  function clean(list) {
    if (!Array.isArray(list)) { return []; }
    return list.filter(function (m) {
      return m && m.id != null && typeof m.audio_path === 'string' && m.audio_path && !isNaN(new Date(m.heard_at).getTime());
    }).sort(function (a, b) { return new Date(b.heard_at) - new Date(a.heard_at); }).slice(0, SHOW);
  }

  function start() {
    call('shared_mornings_now', { max_count: 24 }).then(function (list) {
      mornings = clean(list);
      if (!mornings.length) { return; }
      place();
      var root = document.querySelector('.rr-root');
      if (window.MutationObserver && root) { new MutationObserver(place).observe(root, { childList: true, subtree: true }); }
      setInterval(place, 1500);
    }, function () { /* Quietly leave the section out. */ });
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
