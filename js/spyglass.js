/*
 * The spyglass: the River's way of looking for something.
 *
 * A small folded telescope rests beside the menu. Opened, it draws out into a brass tube you can write in.
 * Then the page falls away to a single round lens that glides over the River's map until it settles on the
 * water where your words can be found, and Raven suggests where to go. If nothing is found, Raven offers to
 * send word by pigeon to the Institute of Relational Being.
 *
 * What you type never leaves this page: the looking is done here in the browser, against a list of the
 * River's pages, springs, wellsprings, threads and words (data/spyglass.json, made at build time by
 * tools/spyglass.py). Quiet waters are not on that list. With Reduce Motion the lens rests still.
 */
(function () {
  'use strict';
  var MAP = '/assets/350c2ba148eff1a2f57434e4c581b31f.svg';
  var data = null, loading = null, bar = null, view = null, lastFocus = null, btn = null;
  function still() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var RAVEN = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#232B47"/><path d="M30.3 7.4 L26.8 6.7 L23.1 6.0 L20.2 7.7 L16.3 12.5 L12.9 17.4 L10.5 21.0 L9.5 26.0 L12.2 34.0 L14.8 32.3 L17.7 29.9 L18.9 28.9 L20.4 25.1 L21.2 25.0 L26.2 20.0 L26.8 16.2 L27.5 11.7 L27.8 8.6 L30.5 7.9 Z" fill="#0E1024" stroke="#8C9BE0" stroke-opacity=".55" stroke-width=".6"/><circle cx="25.0" cy="7.7" r="1.1" fill="#E8C77A"/></svg>';
  // The folded spyglass: three brass sections nested short, and a glint on the lens.
  var ICON = '<svg viewBox="0 0 44 28" width="40" height="26" aria-hidden="true"><g stroke="#2F2B28" stroke-width="1.3" stroke-linejoin="round"><rect class="sg-s1" x="5" y="9" width="13" height="10" rx="2" fill="#B98250"/><rect class="sg-s2" x="15" y="7" width="13" height="14" rx="2" fill="#D9A55C"/><rect class="sg-s3" x="25" y="5" width="13" height="18" rx="2.5" fill="#E8C77A"/></g><ellipse cx="38" cy="14" rx="2.2" ry="7.6" fill="#CFE1E4" stroke="#2F2B28" stroke-width="1.1"/><rect x="2.5" y="11" width="3.5" height="6" rx="1" fill="#2F2B28"/></svg>';

  var css = '' +
    '.sg-btn{display:inline-flex;align-items:center;justify-content:center;min-width:48px;min-height:44px;padding:4px 8px;background:transparent;border:none;border-radius:10px;cursor:pointer}' +
    '.sg-btn:hover,.sg-btn:focus-visible{background:rgba(220,220,220,.12)}' +
    '.sg-btn:focus-visible,.sg-bar :focus-visible,.sg-view :focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}' +
    '.sg-btn svg rect{transition:transform .35s ease}' +
    '.sg-btn:hover .sg-s1,.sg-btn:focus-visible .sg-s1{transform:translateX(-3px)}.sg-btn:hover .sg-s3,.sg-btn:focus-visible .sg-s3{transform:translateX(2px)}' +
    '.sg-bar{position:fixed;z-index:880;left:50%;top:18px;transform:translateX(-50%);display:flex;align-items:stretch;width:64px;max-width:calc(100vw - 20px);height:58px;filter:drop-shadow(0 12px 26px rgba(0,0,0,.5));transition:width .7s cubic-bezier(.2,.8,.2,1)}' +
    '.sg-bar.out{width:min(640px,calc(100vw - 20px))}' +
    '.sg-eye{flex:0 0 22px;margin:15px 0;background:#2F2B28;border-radius:6px 0 0 6px}' +
    '.sg-t1{flex:0 0 12%;margin:9px 0;background:linear-gradient(180deg,#8C5E33,#C8935A 40%,#8C5E33);border:1.5px solid #2F2B28;border-right:none}' +
    '.sg-t2{flex:0 0 14%;margin:4px 0;background:linear-gradient(180deg,#A8743F,#DDB06A 40%,#A8743F);border:1.5px solid #2F2B28;border-right:none}' +
    '.sg-t3{flex:1 1 auto;min-width:0;display:flex;align-items:center;background:linear-gradient(180deg,#C89A4E,#F0D58E 38%,#C89A4E);border:1.5px solid #2F2B28;padding:0 6px 0 12px}' +
    '.sg-t3 input{flex:1 1 auto;min-width:0;height:38px;font-family:Jost,system-ui,sans-serif;font-size:17px;color:#2F2B28;background:rgba(255,253,244,.82);border:1.5px solid #2F2B28;border-radius:10px 14px 10px 12px;padding:0 12px;opacity:0;transition:opacity .4s ease .45s}' +
    '.sg-bar.out .sg-t3 input{opacity:1}' +
    '.sg-lens{flex:0 0 58px;border-radius:50%;margin-left:-10px;background:radial-gradient(circle at 35% 30%,#F5FBFC,#9FD3DC 55%,#4E8A96);border:3px solid #2F2B28;box-shadow:inset 0 0 0 4px #E8C77A;font-family:"Averia Serif Libre",Georgia,serif;font-weight:800;font-size:15px;color:#14163A;cursor:pointer}' +
    '.sg-close{position:absolute;right:-6px;top:-14px;width:34px;height:34px;border-radius:50%;border:1.5px solid #2F2B28;background:#F5EEE1;color:#2F2B28;font-size:18px;line-height:1;cursor:pointer;opacity:0;transition:opacity .3s ease .5s}' +
    '.sg-bar.out .sg-close{opacity:1}' +
    '.sg-hint{position:fixed;z-index:880;left:50%;top:84px;transform:translateX(-50%);width:min(600px,calc(100vw - 32px));margin:0;text-align:center;font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;font-size:16px;color:#EFE6D2;text-shadow:0 2px 10px rgba(0,0,0,.8);pointer-events:none}' +
    '.sg-view{position:fixed;inset:0;z-index:890;background:#04050D;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:20px;padding:max(34px,6vh) 20px 24px;box-sizing:border-box;font-family:Jost,system-ui,sans-serif;color:#EFE6D2;overflow:auto}' +
    '.sg-glass{position:relative;flex:0 0 auto;width:var(--d);height:var(--d);border-radius:50%;overflow:hidden;background:#0E2849;box-shadow:0 0 0 6px #2F2B28,0 0 0 16px #C89A4E,0 0 0 19px #2F2B28,0 0 80px rgba(159,211,220,.25)}' +
    '.sg-map{position:absolute;left:0;top:0;width:var(--m);height:var(--m);background:url(' + MAP + ') center/100% 100% no-repeat;will-change:transform}' +
    '.sg-name{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font-family:"Averia Serif Libre",Georgia,serif;font-size:15px;color:#EFE6D2;text-shadow:0 1px 6px #04050D,0 0 12px #04050D;padding-top:26px}' +
    '.sg-name::before{content:"";position:absolute;left:50%;top:6px;width:9px;height:9px;margin-left:-5px;border-radius:50%;background:#9FD3DC;box-shadow:0 0 0 3px rgba(159,211,220,.25)}' +
    '.sg-name.here{color:#F5E3B0;font-weight:700;font-size:17px}.sg-name.here::before{background:#E8C77A}' +
    '.sg-glass::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.2),rgba(255,255,255,0) 38%),radial-gradient(circle,rgba(4,5,13,0) 62%,rgba(4,5,13,.55) 100%);pointer-events:none}' +
    '.sg-cross{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid #E8C77A;border-radius:50%;opacity:0;transition:opacity .6s ease}' +
    '.sg-view.found .sg-cross{opacity:.9}' +
    '.sg-fog{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 40% 45%,rgba(239,230,210,.75),rgba(239,230,210,.35) 55%,rgba(239,230,210,.6));opacity:0;transition:opacity 1.4s ease}' +
    '.sg-view.lost .sg-fog{opacity:1}' +
    '.sg-say{width:min(520px,100%);background:#14163A;border:1px solid rgba(232,199,122,.45);border-radius:18px 24px 16px 22px;padding:18px 20px 16px;box-sizing:border-box;opacity:0;transform:translateY(8px);transition:opacity .5s ease,transform .5s ease}' +
    '.sg-view.found .sg-say,.sg-view.lost .sg-say{opacity:1;transform:none}' +
    '.sg-say .sg-q{display:flex;gap:12px;align-items:flex-start;margin:0 0 10px;font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;font-size:19px;line-height:1.45}' +
    '.sg-say .sg-q svg{flex:0 0 32px;width:32px;height:32px}' +
    '.sg-say ul{list-style:none;margin:0 0 6px;padding:0;display:flex;flex-direction:column;gap:6px}' +
    '.sg-say li a{display:flex;flex-direction:column;gap:1px;min-height:44px;justify-content:center;padding:6px 12px;border-radius:12px 16px 10px 14px;background:rgba(239,230,210,.08);color:#EFE6D2;text-decoration:none}' +
    '.sg-say li a:hover,.sg-say li a:focus-visible{background:rgba(232,199,122,.22)}' +
    '.sg-say li b{font-weight:600;font-size:16px}.sg-say li span{font-size:13px;color:#C9CCD6}' +
    '.sg-row{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin-top:8px}' +
    '.sg-row button{font-family:Jost,system-ui,sans-serif;font-size:15px;font-weight:600;min-height:44px;padding:8px 16px;border-radius:14px 18px 12px 16px;border:1.5px solid #EFE6D2;background:transparent;color:#EFE6D2;cursor:pointer}' +
    '.sg-row button.solid{background:#E8C77A;border-color:#E8C77A;color:#14163A}' +
    '.sg-scan{margin:0;font-family:"Averia Serif Libre",Georgia,serif;font-style:italic;font-size:17px;color:#C9CCD6;min-height:26px}' +
    '@media (max-width:560px){.sg-bar{top:10px;height:52px}.sg-lens{flex-basis:52px}.sg-t1{flex-basis:8%}.sg-t2{flex-basis:10%}.sg-hint{top:70px;font-size:15px}}' +
    '@media (prefers-reduced-motion: reduce){.sg-bar,.sg-t3 input,.sg-close,.sg-say,.sg-fog,.sg-cross,.sg-btn svg rect{transition:none}}' +
    '@media print{.sg-btn,.sg-bar,.sg-view,.sg-hint{display:none}}';
  function addCss() { if (document.getElementById('sg-css')) { return; } var st = document.createElement('style'); st.id = 'sg-css'; st.textContent = css; document.head.appendChild(st); }

  function load() {
    if (data) { return Promise.resolve(data); }
    if (!loading) { loading = fetch('/data/spyglass.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { data = d; return d; }, function () { loading = null; return null; }); }
    return loading;
  }

  // ---- looking: every word asked for must be somewhere; names count most, then titles, then the words of a page ----
  function norm(t) { return String(t || '').toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9à-ÿ' -]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function stem(w) { return w.length > 4 ? w.replace(/(ies|es|s|ing|ed)$/, '') : w; }
  var SKIP = { the: 1, and: 1, for: 1, with: 1, about: 1, how: 1, what: 1, where: 1, who: 1, can: 1, find: 1, looking: 1, look: 1, are: 1, there: 1, any: 1, some: 1, river: 1 };
  function look(q) {
    var full = norm(q), terms = full.split(' ').filter(function (w) { return w.length >= 2 && !SKIP[w]; }).map(stem);
    if (!terms.length && full) { terms = [stem(full)]; }
    if (!terms.length) { return []; }
    // Short words (AI, art, sea) must be whole words; longer ones may begin a word (grief finds grieving).
    var has = function (hay, t) { return t.length <= 3 ? (' ' + hay + ' ').indexOf(' ' + t + ' ') >= 0 : (' ' + hay).indexOf(' ' + t) >= 0; };
    var out = [];
    data.things.forEach(function (th) {
      var n = norm(th.n), by = norm(th.by), x = th.x || '', sc = 0;
      if (n === full) { sc = 125; }
      else if (full.length > 3 && n.indexOf(full) >= 0) { sc = 105 - Math.min(20, n.length - full.length) * 0.5; }
      else if (terms.every(function (t) { return has(n, t); })) { sc = 90; }
      else if (terms.every(function (t) { return has(n, t) || has(by, t); })) { sc = 70; }
      else if (terms.every(function (t) { return has(n, t) || has(by, t) || has(x, t); })) { sc = 26 + terms.filter(function (t) { return has(n, t); }).length * 10; }
      if (sc && th.k === 'A River word') { sc *= 0.8; }
      if (sc) { out.push({ sc: sc, label: th.n, sub: th.k + (th.by ? ' · ' + th.by : ''), url: th.u, page: th.p }); }
    });
    data.pages.forEach(function (p) {
      var t = norm(p.t + ' ' + p.h), d = norm(p.d), w = p.w || '', sc = 0;
      var name = norm(p.t).replace(/^the /, '');
      if (name === full.replace(/^the /, '')) { sc = 135; }
      else if (full.length > 3 && t.indexOf(full) >= 0) { sc = 118; }
      else if (terms.every(function (x) { return has(t, x); })) { sc = 108; }
      else if (terms.every(function (x) { return has(t, x) || has(d, x); })) { sc = 106; }   // a water that names it in its own line leads the way
      else if (terms.every(function (x) { return has(t, x) || has(d, x) || has(w, x); })) { sc = 30 + terms.filter(function (x) { return has(t, x) || has(d, x); }).length * 8; }
      if (sc) { out.push({ sc: sc, label: p.t, sub: p.d.length > 110 ? p.d.slice(0, 108).replace(/\s+\S*$/, '') + '…' : p.d, url: p.u, page: p.u }); }
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    // At most two finds from any one water, so the answer points to more than one place when it can.
    var per = {}, top = [];
    var named = {};
    out.forEach(function (r) {
      var key = norm(r.label); if (named[key]) { return; }   // a water and the River word for it are one find
      per[r.page] = (per[r.page] || 0) + 1; if (per[r.page] <= 2 && top.length < 4) { top.push(r); named[key] = 1; }
    });
    return top;
  }
  function pageOf(url) { for (var i = 0; i < data.pages.length; i++) { if (data.pages[i].u === url) { return data.pages[i]; } } return null; }

  // ---- the folded spyglass draws out into a tube you can write in ----
  function closeBar() { if (bar) { bar.remove(); bar = null; } var h = document.querySelector('.sg-hint'); if (h) { h.remove(); } document.removeEventListener('keydown', onKey); }
  function closeAll() { closeBar(); if (view) { view.remove(); view = null; document.body.style.overflow = ''; } if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} } }
  function onKey(e) { if (e.key === 'Escape') { closeAll(); } }
  function openBar(prefill) {
    addCss(); closeBar(); load();
    lastFocus = btn || document.activeElement;
    bar = document.createElement('form'); bar.className = 'sg-bar'; bar.setAttribute('role', 'search'); bar.setAttribute('aria-label', 'Look for something on the River');
    bar.innerHTML = '<span class="sg-eye" aria-hidden="true"></span><span class="sg-t1" aria-hidden="true"></span><span class="sg-t2" aria-hidden="true"></span>' +
      '<span class="sg-t3"><label for="sg-in" style="position:absolute;left:-9999px">What are you looking for on the River?</label><input id="sg-in" type="text" maxlength="80" autocomplete="off" placeholder="What are you looking for?" value="' + esc(prefill || '') + '"></span>' +
      '<button type="submit" class="sg-lens" aria-label="Look through the spyglass">Look</button><button type="button" class="sg-close" aria-label="Fold the spyglass away">×</button>';
    document.body.appendChild(bar);
    var hint = document.createElement('p'); hint.className = 'sg-hint'; hint.textContent = 'A word, a name, a place, a longing. Then look.'; document.body.appendChild(hint);
    var input = bar.querySelector('input');
    setTimeout(function () { bar.classList.add('out'); }, 30);
    setTimeout(function () { try { input.focus(); input.select(); } catch (e) {} }, still() ? 40 : 520);
    bar.querySelector('.sg-close').addEventListener('click', closeAll);
    bar.addEventListener('submit', function (e) { e.preventDefault(); var q = input.value.trim(); if (q) { gaze(q); } else { input.focus(); } });
    document.addEventListener('keydown', onKey);
  }

  // ---- the lens: only the round glass is left, gliding over the River's map until it settles ----
  function gaze(q) {
    closeBar(); addCss();
    view = document.createElement('div'); view.className = 'sg-view'; view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-label', 'Looking through the spyglass');
    var d = Math.round(Math.min(window.innerWidth * 0.74, window.innerHeight * 0.4, 400)), m = d * 3.2;
    view.style.setProperty('--d', d + 'px'); view.style.setProperty('--m', m + 'px');
    view.innerHTML = '<div class="sg-glass" aria-hidden="true"><div class="sg-map"></div><div class="sg-fog"></div><div class="sg-cross"></div></div>' +
      '<p class="sg-scan" role="status" aria-live="polite">Looking for “' + esc(q) + '”…</p><div class="sg-say"></div>';
    document.body.appendChild(view); document.body.style.overflow = 'hidden'; document.addEventListener('keydown', onKey);
    var map = view.querySelector('.sg-map'), say = view.querySelector('.sg-say'), scan = view.querySelector('.sg-scan');
    var at = function (x, y) { return 'translate(' + (d / 2 - x / 100 * m).toFixed(1) + 'px,' + (d / 2 - y / 100 * m).toFixed(1) + 'px)'; };
    map.style.transform = at(50, 6);
    load().then(function (got) {
      if (!view) { return; }
      // The Bay is not found by looking.
      var veiled = /\bwyrd/i.test(q);
      var finds = got && !veiled ? look(q) : [];
      var first = finds.length ? pageOf(finds[0].page) : null, spot = first && first.at ? first.at : [50, 45];
      // The waters' names, where they lie on the map, so they drift through the glass as it moves.
      if (got) { var seen = {}; map.innerHTML = got.pages.filter(function (p) { if (p.u === '/flow') { return false; } var k = p.at.join(','); if (seen[k]) { return false; } seen[k] = 1; return true; }).map(function (p) { return '<span class="sg-name' + (first && p.u === first.u ? ' here' : '') + '" style="left:' + p.at[0] + '%;top:' + p.at[1] + '%">' + esc(p.t) + '</span>'; }).join(''); }
      if (first && !map.querySelector('.here')) { var tag = document.createElement('span'); tag.className = 'sg-name here'; tag.style.left = spot[0] + '%'; tag.style.top = spot[1] + '%'; tag.textContent = first.t; map.appendChild(tag); }
      var land = function () {
        if (!view) { return; }
        scan.textContent = '';
        if (finds.length) {
          view.classList.add('found');
          say.innerHTML = '<p class="sg-q"><span role="img" aria-label="Raven says">' + RAVEN + '</span><span>I spy “' + esc(q) + '” ' + (first ? 'near ' + esc(first.t) : 'on the River') + '. ' + (finds.length > 1 ? 'Here is where I would look.' : 'This is where I would look.') + '</span></p>' +
            '<ul>' + finds.map(function (r) { return '<li><a href="' + esc(r.url) + '"><b>' + esc(r.label) + '</b><span>' + esc(r.sub) + '</span></a></li>'; }).join('') + '</ul>' +
            '<div class="sg-row"><button type="button" data-sg="again">Look for something else</button><button type="button" data-sg="close">Fold the spyglass away</button></div>';
        } else {
          view.classList.add('lost');
          say.innerHTML = '<p class="sg-q"><span role="img" aria-label="Raven says">' + RAVEN + '</span><span>' + (veiled ? 'The glass fogs over. Some coves are not found by looking.' : !got ? 'The spyglass could not be raised just now. Perhaps try again in a moment.' : 'I can’t spy “' + esc(q) + '” anywhere on the River yet. Shall we send word by pigeon to the Institute of Relational Being, so it might find a place here?') + '</span></p>' +
            '<div class="sg-row">' + (veiled || !got ? '' : '<button type="button" class="solid" data-sg="pigeon">Send word by pigeon</button>') + '<button type="button" data-sg="again">Look for something else</button><button type="button" data-sg="close">Fold the spyglass away</button></div>';
        }
        var firstBtn = say.querySelector('a, button'); if (firstBtn) { try { firstBtn.focus({ preventScroll: true }); } catch (e) {} }
        say.querySelector('[data-sg="close"]').addEventListener('click', closeAll);
        say.querySelector('[data-sg="again"]').addEventListener('click', function () { var keep = lastFocus; view.remove(); view = null; document.body.style.overflow = ''; openBar(''); lastFocus = keep; });
        var pg = say.querySelector('[data-sg="pigeon"]');
        if (pg) { pg.addEventListener('click', function () { var keep = lastFocus; view.remove(); view = null; document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); if (window.RiverOffer) { window.RiverOffer.open('pigeon', keep); setTimeout(function () { var ta = document.getElementById('offer-text'); if (ta && !ta.value) { ta.value = 'I was looking for: ' + q + '\n'; try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} } }, 60); } }); }
      };
      if (still()) { map.style.transform = at(spot[0], spot[1]); land(); return; }
      // Wander past a few waters, the way an eye does at a telescope, then settle.
      var way = [[50, 6], [28 + (q.length * 7) % 40, 30], [70 - (q.length * 5) % 36, 58], [spot[0] + (spot[0] > 50 ? -9 : 9), spot[1] - 7], spot];
      var t0 = null, total = finds.length ? 3000 : 2400, seg = way.length - 1;
      var ease = function (u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
      var frame = function (ts) {
        if (!view) { return; } if (t0 === null) { t0 = ts; }
        var u = Math.min(1, (ts - t0) / total), f = u * seg, i = Math.min(seg - 1, Math.floor(f)), k = ease(f - i);
        var x = way[i][0] + (way[i + 1][0] - way[i][0]) * k, y = way[i][1] + (way[i + 1][1] - way[i][1]) * k;
        map.style.transform = at(x, y + Math.sin(ts / 260) * 0.35);
        if (u < 1) { requestAnimationFrame(frame); } else { land(); }
      };
      requestAnimationFrame(frame);
    });
  }

  // ---- the folded spyglass rests beside the menu, wherever the River's menu is ----
  function place() {
    var nav = document.querySelector('nav.vnav'); if (!nav || nav.querySelector('.sg-btn')) { return !!nav; }
    addCss();
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sg-btn';
    btn.setAttribute('aria-label', 'The spyglass: look for something on the River'); btn.title = 'The spyglass: look for something on the River'; btn.innerHTML = ICON;
    btn.addEventListener('click', function () { openBar(''); });
    var boat = nav.querySelector('.vmine'); if (boat) { nav.insertBefore(btn, boat); } else { nav.appendChild(btn); }
    return true;
  }
  function begin() { if (place()) { return; } var tries = 0, t = setInterval(function () { tries += 1; if (place() || tries > 40) { clearInterval(t); } }, 250); }
  // The menu is drawn again when a page redraws itself; keep the spyglass beside it.
  setInterval(function () { if (!document.querySelector('.sg-btn')) { place(); } }, 2000);
  window.RiverSpyglass = { open: openBar, look: function (q) { return load().then(function () { return data ? look(q) : []; }); } };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', begin); } else { begin(); }
})();
