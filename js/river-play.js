/*
 * River play: small, living things that make the River feel like a place rather than a website.
 *
 *  - The River keeps time: Moon's true phase rests beside the menu, stars come out after dark,
 *    and each season leaves a small sign (frost on the glass, a petal, a seed, a falling leaf).
 *  - Living moments: each water has one small moment that plays once, each time you arrive.
 *  - Let the current take me: your Boat drifts to a neighboring water, shown on the map.
 *  - Skipping stones: Upstream and Downstream throw a stone that skips to the next water.
 *  - Three to visit: on the widest waters, Raven picks three, different each visit.
 *
 * Nothing here is stored, nothing is sent,
 * nothing takes a touch away from the page, and everything rests still with Reduce Motion.
 */
(function () {
  'use strict';
  var D = document, W = window;
  function still() { try { return W.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function here() { return (location.pathname || '').replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/'; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) { e.className = cls; } if (html) { e.innerHTML = html; } return e; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var PATH = here();
  // The opening, the Bay (which keeps its own time), scrolls and the Boat stay as they are.
  var PLAIN = { '/': 1, '/wyrdos-bay': 1, '/scroll': 1, '/boat': 1, '/lunar-journal': 1 };
  var MAP = '/assets/350c2ba148eff1a2f57434e4c581b31f.svg';
  var RAVEN = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#232B47"/><path d="M30.3 7.4 L26.8 6.7 L23.1 6.0 L20.2 7.7 L16.3 12.5 L12.9 17.4 L10.5 21.0 L9.5 26.0 L12.2 34.0 L14.8 32.3 L17.7 29.9 L18.9 28.9 L20.4 25.1 L21.2 25.0 L26.2 20.0 L26.8 16.2 L27.5 11.7 L27.8 8.6 L30.5 7.9 Z" fill="#0E1024" stroke="#8C9BE0" stroke-opacity=".55" stroke-width=".6"/><circle cx="25.0" cy="7.7" r="1.1" fill="#E8C77A"/></svg>';

  var css =
    '.rp-moon{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;border-radius:10px;text-decoration:none}' +
    '.rp-moon:hover,.rp-moon:focus-visible{background:rgba(220,220,220,.12)}.rp-moon:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}' +
    '.rp-moon svg{width:24px;height:24px;display:block;filter:drop-shadow(0 0 5px rgba(245,238,225,.45))}' +
    '.rp-sky{position:fixed;left:0;top:0;width:100%;height:230px;pointer-events:none;z-index:1;overflow:hidden;-webkit-mask-image:linear-gradient(#000 40%,transparent);mask-image:linear-gradient(#000 40%,transparent)}' +
    '.rp-sky i{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:#F5EEE1;opacity:.5;animation:rp-twinkle var(--t) ease-in-out infinite;animation-delay:var(--d)}' +
    '.rp-frost{position:fixed;top:0;width:110px;height:110px;pointer-events:none;z-index:1;opacity:.2}.rp-frost.l{left:0}.rp-frost.r{right:0;transform:scaleX(-1)}' +
    '.rp-layer{position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden}' +
    '.rp-layer>*{position:absolute;left:0;top:0;will-change:transform,opacity}' +
    '.rp-glow{width:9px;height:9px;border-radius:50%;background:#F4E7A1;box-shadow:0 0 10px 4px rgba(244,231,161,.55)}' +
    '.rp-spore{width:6px;height:6px;border-radius:50%;background:#9FD3DC;box-shadow:0 0 8px 3px rgba(159,211,220,.5)}' +
    '.rp-mist{width:46vw;height:30vh;border-radius:50%;background:radial-gradient(closest-side,rgba(245,245,250,.5),rgba(245,245,250,0));filter:blur(10px)}' +
    '.rp-ring{border:2px solid rgba(207,225,228,.8);border-radius:50%;width:70px;height:22px;margin:-11px 0 0 -35px}' +
    '.rp-wing{transform-box:fill-box;transform-origin:50% 100%;animation:rp-flap var(--f,.5s) ease-in-out infinite alternate}' +
    '.rp-drift{position:fixed;inset:0;z-index:120;background:rgba(10,18,40,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:18px;box-sizing:border-box;font-family:Jost,sans-serif;color:#F5EEE1;animation:rp-in .35s ease both}' +
    '.rp-dmap{position:relative;width:min(84vw,62vh);aspect-ratio:1;border-radius:46% 54% 50% 50% / 52% 48% 52% 48%;overflow:hidden;background:#14284A url(' + MAP + ') center/100% 100% no-repeat;box-shadow:0 0 0 3px rgba(232,199,122,.6),0 20px 50px rgba(0,0,0,.5)}' +
    '.rp-dboat{position:absolute;width:15%;transform:translate(-50%,-70%);transition:left 2.3s cubic-bezier(.45,.05,.3,1),top 2.3s cubic-bezier(.45,.05,.3,1);filter:drop-shadow(0 3px 6px rgba(0,0,0,.5))}' +
    '.rp-dboat svg,.rp-dboat img{display:block;width:100%;animation:rp-bob 1.2s ease-in-out infinite alternate}' +
    '.rp-dspot{position:absolute;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#E8C77A;box-shadow:0 0 0 0 rgba(232,199,122,.7);animation:rp-ping 1.2s ease-out infinite}' +
    '.rp-drift p{margin:0;font-size:19px;line-height:1.45;text-align:center;max-width:520px}.rp-drift p b{font-family:"Averia Serif Libre",Georgia,serif;font-size:22px}' +
    '.rp-drift button{font-family:Jost,sans-serif;font-size:16px;color:#F5EEE1;background:transparent;border:1.5px dashed rgba(245,238,225,.6);border-radius:16px 20px 14px 18px;padding:8px 18px;min-height:44px;cursor:pointer}' +
    '.rp-drift button:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}' +
    '.rp-stone{position:fixed;left:0;top:0;z-index:60;width:18px;height:12px;margin:-6px 0 0 -9px;pointer-events:none}.rp-stone i{display:block;width:18px;height:12px;border-radius:55% 45% 50% 50% / 60% 55% 45% 40%;background:#CFD3D9;box-shadow:inset -3px -2px 0 rgba(0,0,0,.25)}' +
    '.rp-skip{position:fixed;left:0;top:0;z-index:59;pointer-events:none;border:2px solid rgba(159,211,220,.85);border-radius:50%;width:46px;height:14px;margin:-7px 0 0 -23px}' +
    '.rp-three{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;padding:14px 18px;background:rgba(14,30,58,.72);border:1.5px solid rgba(159,211,220,.45);border-radius:22px 28px 20px 26px;font-family:Jost,sans-serif;color:#F5EEE1}' +
    '.rp-three .rp-r{width:44px;height:44px;flex:0 0 44px}.rp-three .rp-r svg{width:44px;height:44px;display:block}' +
    '.rp-three p{margin:0;font-style:italic;font-size:16px;flex:0 1 auto}' +
    '.rp-three .rp-picks{display:flex;flex-wrap:wrap;gap:8px;flex:1 1 300px}' +
    '.rp-three a{display:inline-flex;flex-direction:column;justify-content:center;min-height:44px;padding:6px 14px;background:#FBF7EF;color:#2F2B28!important;text-decoration:none;border-radius:16px 20px 14px 18px;font-size:15px;font-weight:600;line-height:1.25;max-width:260px;animation:rp-in .5s ease both}' +
    '.rp-three a:hover{background:#F5E3B0}.rp-three a:focus-visible,.rp-three button:focus-visible{outline:2px dashed #9FD3DC;outline-offset:3px}' +
    '.rp-three button{font-family:Jost,sans-serif;font-size:15px;color:#F5EEE1;background:none;border:0;text-decoration:underline;text-underline-offset:3px;min-height:44px;cursor:pointer;padding:0 4px}' +
    '@keyframes rp-twinkle{0%,100%{opacity:.25}50%{opacity:.85}}' +
    '@keyframes rp-flap{from{transform:scaleY(1)}to{transform:scaleY(-.55)}}' +
    '@keyframes rp-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '@keyframes rp-bob{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}' +
    '@keyframes rp-ping{to{box-shadow:0 0 0 18px rgba(232,199,122,0)}}' +
    '@media (prefers-reduced-motion: reduce){.rp-sky i,.rp-wing,.rp-drift,.rp-dboat svg,.rp-dboat img,.rp-dspot,.rp-three a{animation:none}.rp-dboat{transition:none}}' +
    '@media print{.rp-sky,.rp-frost,.rp-layer,.rp-moon,.rp-three{display:none}}';
  function addCss() { if (D.getElementById('rp-css')) { return; } var st = el('style'); st.id = 'rp-css'; st.textContent = css; D.head.appendChild(st); }

  // ---------------------------------------------------------------- The River keeps time
  var SYNODIC = 29.530588853;
  function moonNow(t) {
    var age = (((t || Date.now()) / 864e5 - 10962.76) % SYNODIC + SYNODIC) % SYNODIC, f = age / SYNODIC;
    var name = f < 0.03 || f > 0.97 ? 'New Moon' : f < 0.22 ? 'Waxing crescent Moon' : f < 0.28 ? 'First quarter Moon' : f < 0.47 ? 'Waxing gibbous Moon' : f < 0.53 ? 'Full Moon' : f < 0.72 ? 'Waning gibbous Moon' : f < 0.78 ? 'Last quarter Moon' : 'Waning crescent Moon';
    return { age: age, f: f, name: name };
  }
  function season() { try { return W.RiverSeason ? W.RiverSeason.now() : null; } catch (e) { return null; } }
  function moonSvg(m, south) {
    var r = 10, c = 12, p = 2 * Math.PI * m.f, rx = Math.abs(Math.cos(p)) * r, waxing = m.f < 0.5, gib = m.f > 0.25 && m.f < 0.75;
    // The lit limb is on the right while waxing (seen from the north); the terminator is half an ellipse.
    var lit = 'M' + c + ' ' + (c - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + c + ' ' + (c + r) + ' A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + (gib ? 1 : 0) + ' ' + c + ' ' + (c - r) + ' Z';
    var flip = (waxing ? 1 : -1) * (south ? -1 : 1);
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#2A3558" stroke="#8C9BE0" stroke-opacity=".5" stroke-width=".8"/><path d="' + lit + '" fill="#F5EEE1"' + (flip < 0 ? ' transform="translate(24 0) scale(-1 1)"' : '') + '/></svg>';
  }
  function isNight(s) {
    var h = new Date().getHours() + new Date().getMinutes() / 60, k = s ? s.season : 'spring';
    var dusk = k === 'winter' ? 17.5 : k === 'summer' ? 21 : 19, dawn = k === 'winter' ? 7 : k === 'summer' ? 5 : 6;
    return h >= dusk || h < dawn;
  }
  function placeMoon() {
    var nav = D.querySelector('nav.vnav'); if (!nav) { return false; }
    if (nav.querySelector('.rp-moon')) { return true; }
    var s = season(), m = moonNow(), night = isNight(s);
    var words = m.name + (s ? ' · ' + s.title.toLowerCase() + (night ? ' night' : ' day') + ' on the River' : '');
    var a = el('a', 'rp-moon', moonSvg(m, s && s.south)); a.href = '/moon'; a.title = words; a.setAttribute('aria-label', words + '. Visit Moon');
    var before = nav.querySelector('.sg-btn') || nav.querySelector('.vmine'); if (before) { nav.insertBefore(a, before); } else { nav.appendChild(a); }
    return true;
  }
  function sky() {
    var s = season();
    if (isNight(s) && !D.querySelector('.rp-sky')) {
      var box = el('div', 'rp-sky'); box.setAttribute('aria-hidden', 'true');
      var seed = 7; function r() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
      var h = '';
      for (var i = 0; i < 34; i++) { h += '<i style="left:' + (r() * 100).toFixed(1) + '%;top:' + (r() * 200).toFixed(0) + 'px;--s:' + (1.2 + r() * 2).toFixed(1) + 'px;--t:' + (2.5 + r() * 4).toFixed(1) + 's;--d:-' + (r() * 5).toFixed(1) + 's"></i>'; }
      box.innerHTML = h; D.body.appendChild(box);
    }
    if (s && s.season === 'winter' && !D.querySelector('.rp-frost')) {
      // Frost on the glass: a few feathery ferns in the top corners.
      var fern = '';
      for (var k = 0; k < 5; k++) {
        var ang = 8 + k * 18, len = 132 - k * 9, rad = ang * Math.PI / 180, x2 = Math.cos(rad) * len, y2 = Math.sin(rad) * len;
        fern += '<path d="M0 0 L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>';
        for (var j = 1; j < 6; j++) {
          var t = j / 6, bx = x2 * t, by = y2 * t, bl = (1 - t) * 26 + 6;
          fern += '<path d="M' + bx.toFixed(1) + ' ' + by.toFixed(1) + ' l' + (Math.cos(rad + 0.9) * bl).toFixed(1) + ' ' + (Math.sin(rad + 0.9) * bl).toFixed(1) + ' M' + bx.toFixed(1) + ' ' + by.toFixed(1) + ' l' + (Math.cos(rad - 0.9) * bl).toFixed(1) + ' ' + (Math.sin(rad - 0.9) * bl).toFixed(1) + '"/>';
        }
      }
      ['l', 'r'].forEach(function (side) { var f = el('div', 'rp-frost ' + side, '<svg viewBox="0 0 150 150" width="110" height="110" fill="none" stroke="#EAF4F7" stroke-width="1.1" stroke-linecap="round">' + fern + '</svg>'); f.setAttribute('aria-hidden', 'true'); D.body.appendChild(f); });
    }
  }

  // ---------------------------------------------------------------- Living moments
  var layer = null;
  function stage() { if (!layer) { layer = el('div', 'rp-layer'); layer.setAttribute('aria-hidden', 'true'); D.body.appendChild(layer); } return layer; }
  function vw() { return W.innerWidth; } function vh() { return W.innerHeight; }
  function put(node, frames, opts) {
    stage().appendChild(node);
    var a = node.animate(frames, Object.assign({ duration: 6000, easing: 'ease-in-out', fill: 'both' }, opts || {}));
    a.onfinish = function () { if (node.parentNode) { node.parentNode.removeChild(node); } };
    return a;
  }
  function tr(x, y, extra) { return 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)' + (extra ? ' ' + extra : ''); }
  function ring(x, y, delay, size) {
    var r = el('div', 'rp-ring');
    put(r, [{ transform: tr(x, y, 'scale(.15)'), opacity: 0.9 }, { transform: tr(x, y, 'scale(' + (size || 2.4) + ')'), opacity: 0 }], { duration: 1700, delay: delay || 0, easing: 'ease-out' });
  }
  function svgNode(w, h, inner) { var d = el('div', '', '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + inner + '</svg>'); return d; }
  // A bird seen from the side, far off: two wings beating, a body, and for the heron a long neck and trailing legs.
  function birdNode(kind) {
    var c = kind === 'heron' ? '#C9D6E0' : kind === 'hawk' ? '#D9B98C' : kind === 'swallow' ? '#9FD3DC' : '#F5EEE1';
    var f = kind === 'heron' ? '.75s' : kind === 'hawk' ? '1.4s' : kind === 'swallow' ? '.22s' : '.42s';
    var body = '<ellipse cx="40" cy="30" rx="13" ry="4.2" fill="' + c + '"/>';
    var extra = kind === 'heron' ? '<path d="M51 29 q8 -1 9 -8 q1 -5 8 -5 l7 1 l-7 2 q-3 1 -4 6 q-2 9 -12 8" fill="' + c + '"/><path d="M28 31 L4 36 M28 32 L6 40" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round"/>'
      : kind === 'swallow' ? '<path d="M28 30 L12 25 M28 30 L12 35" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round"/><circle cx="53" cy="29" r="3.4" fill="' + c + '"/>'
        : '<circle cx="53" cy="29" r="3.2" fill="' + c + '"/><path d="M28 30 l-8 -2 l0 4 z" fill="' + c + '"/>';
    var wing = '<path class="rp-wing" style="--f:' + f + '" d="M30 30 Q36 6 48 2 Q47 18 50 30 Z" fill="' + c + '" fill-opacity=".92"/>';
    return svgNode(80, 48, body + extra + wing);
  }
  function fly(kind, pts, ms, scale) {
    var n = birdNode(kind), s = scale || 1;
    put(n, pts.map(function (p, i) { return { transform: tr(p[0] * vw(), p[1] * vh(), 'scale(' + (p[2] < 0 ? -s : s) + ',' + s + ') rotate(' + (p[3] || 0) + 'deg)'), opacity: i === 0 || i === pts.length - 1 ? 0 : 1 }; }), { duration: ms, easing: 'linear' });
  }
  var MOMENT = {
    fireflies: function () {
      for (var i = 0; i < 12; i++) {
        var x = rnd(0.06, 0.92) * vw(), y = rnd(0.3, 0.86) * vh(), fr = [];
        for (var k = 0; k <= 6; k++) { fr.push({ transform: tr(x + rnd(-46, 46), y + rnd(-34, 34)), opacity: k === 0 || k === 6 ? 0 : (k % 2 ? rnd(0.75, 1) : rnd(0.08, 0.3)) }); }
        put(el('div', 'rp-glow'), fr, { duration: rnd(6500, 9000), delay: rnd(0, 1400) });
      }
    },
    spores: function () {
      for (var i = 0; i < 14; i++) {
        var x = rnd(0.05, 0.95) * vw();
        put(el('div', 'rp-spore'), [{ transform: tr(x, vh() + 10), opacity: 0 }, { transform: tr(x + rnd(-30, 30), vh() * 0.6), opacity: 0.9 }, { transform: tr(x + rnd(-60, 60), vh() * rnd(0.15, 0.35)), opacity: 0 }], { duration: rnd(5500, 8000), delay: rnd(0, 1800), easing: 'ease-out' });
      }
    },
    mist: function () {
      for (var i = 0; i < 6; i++) {
        var x = rnd(-0.15, 0.7) * vw();
        put(el('div', 'rp-mist'), [{ transform: tr(x, vh() * 0.95), opacity: 0 }, { transform: tr(x + rnd(-40, 60), vh() * 0.6), opacity: 0.55 }, { transform: tr(x + rnd(-60, 90), vh() * 0.25), opacity: 0 }], { duration: rnd(6500, 8500), delay: i * 420, easing: 'ease-out' });
      }
    },
    drop: function (n) {
      n = n || 1;
      for (var i = 0; i < n; i++) {
        (function (i) {
          var x = (n === 1 ? 0.5 : rnd(0.12, 0.88)) * vw(), y = (n === 1 ? 0.46 : rnd(0.4, 0.8)) * vh(), delay = i * 520;
          var d = svgNode(14, 20, '<path d="M7 1 C 10 8, 13 11, 13 14 A6 6 0 0 1 1 14 C 1 11, 4 8, 7 1 Z" fill="#9FD3DC"/>');
          put(d, [{ transform: tr(x - 7, -24), opacity: 1 }, { transform: tr(x - 7, y - 16), opacity: 1 }], { duration: 900, delay: delay, easing: 'cubic-bezier(.5,0,1,.6)' });
          ring(x, y, delay + 880); ring(x, y, delay + 1180, 3.4); ring(x, y, delay + 1500, 4.4);
        })(i);
      }
    },
    rain: function () { MOMENT.drop(6); },
    leaf: function (n) {
      n = n || 1;
      for (var i = 0; i < n; i++) {
        var up = n > 1 && i % 2, y0 = (up ? 0.3 : 0.74) * vh(), y1 = (n > 1 ? 0.56 : 0.7) * vh(), col = ['#D9A55C', '#C9855A', '#A9C79A'][i % 3];
        var lf = svgNode(38, 22, '<path d="M2 11 C 10 0, 26 0, 36 11 C 26 22, 10 22, 2 11 Z" fill="' + col + '"/><path d="M2 11 L36 11" stroke="#5A4632" stroke-opacity=".6" stroke-width="1"/>');
        var fr = [];
        for (var k = 0; k <= 8; k++) { var t = k / 8; fr.push({ transform: tr(-50 + t * (vw() + 100), y0 + (y1 - y0) * Math.min(1, t * 1.6) + Math.sin(t * 9 + i) * 10, 'rotate(' + (Math.sin(t * 7 + i) * 24).toFixed(0) + 'deg) scale(1.5)'), opacity: k === 0 || k === 8 ? 0 : 1 }); }
        put(lf, fr, { duration: 9000, delay: i * 700, easing: 'linear' });
      }
    },
    leaves: function () { MOMENT.leaf(2); },
    driftwood: function () {
      var y = vh() * 0.82, w = svgNode(120, 44, '<path d="M6 30 Q30 22 60 26 Q92 30 114 24 L116 32 Q92 40 60 36 Q28 32 8 38 Z" fill="#B98250" stroke="#5A4632" stroke-width="1.2"/><path d="M70 27 Q76 12 90 8 M80 16 l8 4" stroke="#B98250" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M0 42 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#9FD3DC" stroke-opacity=".7" stroke-width="1.6" fill="none"/>');
      var fr = [];
      for (var k = 0; k <= 10; k++) { var t = k / 10; fr.push({ transform: tr(-140 + t * (vw() + 280), y + Math.sin(t * 14) * 7, 'rotate(' + (Math.sin(t * 14 + 1) * 5).toFixed(1) + 'deg) scale(1.3)'), opacity: 1 }); }
      put(w, fr, { duration: 11000, easing: 'linear' });
    },
    dragonfly: function () {
      var d = svgNode(54, 30, '<path d="M6 16 L40 16" stroke="#7FD0C0" stroke-width="2.6" stroke-linecap="round"/><circle cx="43" cy="16" r="3.6" fill="#7FD0C0"/><g fill="#EAF4F7" fill-opacity=".6"><ellipse class="rp-wing" style="--f:.06s" cx="30" cy="8" rx="5" ry="9"/><ellipse class="rp-wing" style="--f:.07s" cx="22" cy="9" rx="4" ry="8"/></g>');
      var pts = [[-0.1, 0.5], [0.2, 0.42], [0.22, 0.43], [0.48, 0.62], [0.5, 0.6], [0.5, 0.6], [0.74, 0.34], [0.76, 0.36], [1.1, 0.5]];
      put(d, pts.map(function (p, i) { return { transform: tr(p[0] * vw(), p[1] * vh(), 'scale(1.4)'), opacity: 1, easing: i % 2 ? 'ease-out' : 'linear' }; }), { duration: 6500, easing: 'linear' });
    },
    fishjump: function () {
      var x0 = vw() * 0.3, x1 = vw() * 0.62, y = vh() * 0.72, top = vh() * 0.44;
      var f = svgNode(60, 26, '<path d="M14 13 C 24 2, 46 2, 56 13 C 46 24, 24 24, 14 13 Z" fill="#CFE1E4"/><path d="M17 13 L3 4 L3 22 Z" fill="#CFE1E4"/><circle cx="47" cy="10" r="1.6" fill="#2F2B28"/>');
      var fr = [];
      for (var k = 0; k <= 10; k++) { var t = k / 10, yy = y - (y - top) * 4 * t * (1 - t); fr.push({ transform: tr(x0 + (x1 - x0) * t - 30, yy - 13, 'rotate(' + (-55 + t * 110).toFixed(0) + 'deg) scale(1.7)'), opacity: k === 0 || k === 10 ? 0 : 1 }); }
      ring(x0, y, 600); ring(x0, y, 850, 3.2);
      put(f, fr, { duration: 1500, delay: 700, easing: 'linear' });
      ring(x1, y, 2150); ring(x1, y, 2400, 3.4); ring(x1, y, 2700, 4.4);
    },
    gull: function () { fly('gull', [[-0.1, 0.3, 1], [0.3, 0.22, 1], [0.7, 0.28, 1], [1.1, 0.16, 1]], 8000, 0.9); },
    swallow: function () { fly('swallow', [[-0.1, 0.5, 1, -10], [0.3, 0.3, 1, -18], [0.55, 0.52, 1, 20], [0.8, 0.3, 1, -20], [1.1, 0.4, 1, 5]], 4200, 0.7); },
    hawk: function () { var p = []; for (var k = 0; k <= 16; k++) { var a = k / 16 * Math.PI * 2.5; p.push([0.5 + Math.cos(a) * 0.3, 0.32 + Math.sin(a) * 0.14, Math.sin(a) > 0 ? -1 : 1]); } fly('hawk', p, 12000, 0.8); },
    heron: function () { fly('heron', [[0.12, 0.84, 1, -6], [0.16, 0.8, 1, -18], [0.4, 0.5, 1, -16], [0.75, 0.24, 1, -10], [1.12, 0.08, 1, -6]], 8500, 1.5); }
  };
  var WATER = {
    '/source': 'drop', '/streams': 'leaf', '/riparian': 'dragonfly', '/tributaries': 'leaves', '/canyon': 'hawk', '/watershed': 'rain', '/driftline': 'driftwood', '/oxbow': 'leaf',
    '/retting-pond': 'dragonfly', '/swimming-hole': 'fishjump', '/eddies': 'fireflies', '/lakes': 'fishjump', '/islands': 'gull', '/waterfall': 'mist',
    '/local-currents': 'swallow', '/channels': 'leaf', '/estuary': 'heron', '/delta': 'heron', '/confluences': 'leaves', '/harbour': 'gull', '/ocean': 'gull',
    '/groundwater': 'spores', '/well': 'drop', '/canal': 'leaf', '/capital-journey': 'leaves'
  };
  function moment() {
    var kind = WATER[PATH]; if (!kind || still() || !D.body.animate) { return; }
    try { MOMENT[kind](); } catch (e) {}
  }
  // The season leaves one small sign, now and then: a petal in spring, a seed in summer, a leaf in autumn.
  function seasonSign() {
    var s = season(); if (!s || still() || !D.body.animate || s.season === 'winter') { return; }
    if (Math.random() > 0.34) { return; }
    var art = s.season === 'spring' ? svgNode(18, 18, '<path d="M9 1 C 15 5, 16 12, 9 17 C 2 12, 3 5, 9 1 Z" fill="#F2D3BC"/>')
      : s.season === 'summer' ? svgNode(26, 30, '<path d="M13 12 L13 28" stroke="#F5EEE1" stroke-width="1"/><g stroke="#F5EEE1" stroke-width=".9" stroke-linecap="round"><path d="M13 12 L3 4 M13 12 L8 1 M13 12 L13 0 M13 12 L18 1 M13 12 L23 4"/></g><circle cx="13" cy="28" r="1.6" fill="#D9A55C"/>')
        : svgNode(26, 22, '<path d="M2 11 C 8 0, 18 0, 24 11 C 18 22, 8 22, 2 11 Z" fill="#C9855A"/><path d="M2 11 L24 11" stroke="#5A4632" stroke-opacity=".6"/>');
    var x = rnd(0.2, 0.8) * vw(), fr = [];
    for (var k = 0; k <= 8; k++) { var t = k / 8; fr.push({ transform: tr(x + Math.sin(t * 8) * 50 + t * 40, -30 + t * (vh() * 0.8), 'rotate(' + (Math.sin(t * 6) * 40).toFixed(0) + 'deg)'), opacity: k === 8 ? 0 : 0.95 }); }
    put(art, fr, { duration: 9000, easing: 'linear' });
  }

  // ---------------------------------------------------------------- Let the current take me
  function mapOf() { return W.RiverMap || { NODE: {}, ORDER: [] }; }
  function driftTarget() {
    var M = mapOf(), cur = M.NODE[PATH], recent = {};
    try { (JSON.parse(localStorage.getItem('rr.trail') || '[]') || []).slice(-3).forEach(function (e) { if (e && e.path) { recent[e.path] = 1; } }); } catch (e) {}
    var c = Object.keys(M.NODE).filter(function (k) { return k !== PATH && !recent[k] && k !== '/moon' && k !== '/oxbow'; });
    if (!c.length) { c = Object.keys(M.NODE).filter(function (k) { return k !== PATH && k !== '/oxbow'; }); }
    if (cur) { c.sort(function (a, b) { var A = M.NODE[a], B = M.NODE[b]; return Math.hypot(A[1] - cur[1], A[2] - cur[2]) - Math.hypot(B[1] - cur[1], B[2] - cur[2]); }); c = c.slice(0, 5); }
    return c[Math.floor(Math.random() * c.length)] || null;
  }
  function boatArt() {
    try { var b = JSON.parse(localStorage.getItem('rr.boat.v1') || 'null'), L = W.RiverBoatLooks; if (b && b.v === 1 && L) { return '<img alt="" src="' + L.uri(L.lookOf(b), L.keepsakesFor(b)) + '">'; } } catch (e) {}
    return '<svg viewBox="0 0 60 50"><path d="M6 34 L54 34 L46 46 L14 46 Z" fill="#B98250" stroke="#2F2B28" stroke-width="1.4"/><path d="M30 34 L30 4" stroke="#2F2B28" stroke-width="1.6"/><path d="M32 6 L50 30 L32 30 Z" fill="#F5EEE1" stroke="#2F2B28" stroke-width="1.2"/><path d="M28 10 L14 30 L28 30 Z" fill="#E8C77A" stroke="#2F2B28" stroke-width="1.2"/></svg>';
  }
  function drift() {
    var M = mapOf(), to = driftTarget(); if (!to) { location.href = '/flow'; return; }
    addCss();
    var from = M.NODE[PATH] || ['', 50, 50], T = M.NODE[to], name = /^(The|Moon)\b/.test(T[0]) ? T[0] : 'the ' + T[0];
    var o = el('div', 'rp-drift'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'The current is carrying you to ' + name);
    o.innerHTML = '<div class="rp-dmap" aria-hidden="true"><span class="rp-dspot" style="left:' + T[1] + '%;top:' + T[2] + '%"></span><span class="rp-dboat" style="left:' + from[1] + '%;top:' + from[2] + '%">' + boatArt() + '</span></div>' +
      '<p role="status">The current is carrying you to<br><b>' + esc(name) + '</b></p><button type="button">Stay here</button>';
    D.body.appendChild(o);
    var go = setTimeout(function () { location.href = to; }, still() ? 1400 : 3000);
    function stay() { clearTimeout(go); if (o.parentNode) { o.parentNode.removeChild(o); } D.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') { stay(); } }
    o.querySelector('button').addEventListener('click', stay); D.addEventListener('keydown', key);
    try { o.querySelector('button').focus(); } catch (e) {}
    var boat = o.querySelector('.rp-dboat'); setTimeout(function () { boat.style.left = T[1] + '%'; boat.style.top = T[2] + '%'; }, 80);
    // Coming back with the browser's Back button, the page is as it was.
    W.addEventListener('pageshow', function (e) { if (e.persisted) { stay(); } });
  }

  // ---------------------------------------------------------------- Skipping stones
  function skip(a, ev) {
    var nav = a.parentNode.getBoundingClientRect(), r = a.getBoundingClientRect(), down = a.classList.contains('rc-down');
    var x0 = down ? nav.left + 10 : nav.right - 10, x1 = r.left + r.width / 2, y = r.top + r.height / 2, hops = 4, ms = 1050;
    var stone = el('div', 'rp-stone', '<i></i>'); D.body.appendChild(stone);
    var fr = [], N = 28;
    for (var k = 0; k <= N; k++) {
      var t = k / N, hop = Math.min(hops - 1, Math.floor(t * hops)), u = t * hops - hop, height = 46 * Math.pow(0.68, hop);
      fr.push({ transform: tr(x0 + (x1 - x0) * t, y - height * 4 * u * (1 - u), 'rotate(' + (t * 300).toFixed(0) + 'deg)') });
    }
    stone.animate(fr, { duration: ms, easing: 'linear', fill: 'both' });
    for (var h = 1; h <= hops; h++) {
      (function (h) {
        setTimeout(function () {
          var rg = el('div', 'rp-skip'); D.body.appendChild(rg);
          var x = x0 + (x1 - x0) * h / hops;
          rg.animate([{ transform: tr(x, y, 'scale(.2)'), opacity: 0.9 }, { transform: tr(x, y, 'scale(1.7)'), opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'both' }).onfinish = function () { if (rg.parentNode) { rg.parentNode.removeChild(rg); } };
        }, ms * h / hops - 20);
      })(h);
    }
    setTimeout(function () { location.href = a.href; }, ms + 180);
    W.addEventListener('pageshow', function (e) { if (e.persisted && stone.parentNode) { stone.parentNode.removeChild(stone); } });
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest('.rc-flow a.rc-up, .rc-flow a.rc-down');
    if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || still() || !D.body.animate) { return; }
    ev.preventDefault(); addCss(); skip(a, ev);
  });

  // ---------------------------------------------------------------- Three to visit
  var THREE = { '/ocean': ['wellsprings', 'Three wellsprings I would visit today:'], '/springs': ['springs', 'Three springs I would drink from today:'], '/groundwater': ['threads', 'Three threads I would follow today:'] };
  var things = null;
  function three() {
    var cfg = THREE[PATH]; if (!cfg || D.querySelector('.rp-three')) { return; }
    var main = D.querySelector('.rr-root main'); if (!main) { return; }
    var h1 = main.querySelector('h1'), anchor = h1; while (anchor && anchor.parentNode !== main) { anchor = anchor.parentNode; }
    if (!anchor) { return; }
    fetch('/data/spyglass.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || D.querySelector('.rp-three')) { return; }
      things = (d.things || []).filter(function (t) { return t.p === PATH && t.k !== 'A River word'; });
      if (things.length < 6) { return; }
      addCss();
      var box = el('section', 'rp-three'); box.setAttribute('data-rr-keep', ''); box.setAttribute('aria-label', 'Three to visit, chosen by Raven');
      box.innerHTML = '<span class="rp-r" role="img" aria-label="Raven says">' + RAVEN + '</span><p>' + esc(cfg[1]) + '</p><div class="rp-picks"></div><button type="button">Three others</button>';
      function deal() {
        var pool = things.slice(), out = [];
        while (out.length < 3 && pool.length) { out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); }
        box.querySelector('.rp-picks').innerHTML = out.map(function (t) { return '<a href="' + esc(t.u) + '">' + esc(t.n) + '</a>'; }).join('');
      }
      deal(); box.querySelector('button').addEventListener('click', deal);
      // Same-page picks open in place, without loading the page again.
      box.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a'); if (!a) { return; } var u = a.getAttribute('href'), i = u.indexOf('#'); if (i > 0 && u.slice(0, i) === PATH) { e.preventDefault(); location.hash = u.slice(i); } });
      if (anchor.nextSibling) { main.insertBefore(box, anchor.nextSibling); } else { main.appendChild(box); }
    }, function () {});
  }

  // ---------------------------------------------------------------- Begin
  function begin() {
    if (PLAIN[PATH]) { return; }
    addCss();
    var tries = 0, t = setInterval(function () { tries += 1; if (placeMoon() || tries > 40) { clearInterval(t); } }, 250);
    setInterval(function () { if (!D.querySelector('.rp-moon')) { placeMoon(); } }, 2000);
    sky();
    setTimeout(moment, 1500);
    setTimeout(seasonSign, 9000);
    setTimeout(three, 700);
  }
  W.RiverPlay = { drift: drift, moment: moment, moonNow: moonNow };
  if (D.readyState === 'loading') { D.addEventListener('DOMContentLoaded', begin); } else { begin(); }
})();
