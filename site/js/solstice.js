/*
 * The Solstice, seen from Moon (with Joe, IRB co-founder).
 *
 * From about 12 hours before each solstice until about 12 hours after, the first River page a visitor lands on
 * opens a screen-wide moment: Earth from out in space, leaning, turning, half in Sun's light, with Raven perched on
 * Moon in the upper right telling, a few words at a time, what is happening in each half of the world and what the
 * turning means for the seasons and the rest of life. It flows into a few words about the Relational River (RR) and
 * an invitation to the Becoming Quest. About 90 seconds; it can be closed, paused or skipped at any moment, and with
 * Reduce Motion it holds still and moves on only when asked.
 *
 * Shown once per solstice in this browser (only "seen" and which solstice are kept, in localStorage). Nothing is
 * sent anywhere. The same moment plays any time at /solstice, and ?solstice=1 on any page shows it.
 * For making the shareable film: /solstice?film=1 lays it out for recording and exposes RRSolstice.seek(seconds).
 *
 * Solstice times are worked out ahead with astronomy-engine (UTC).
 */
(function () {
  'use strict';

  var TURNS = [
    ['2026-12-21T20:50:22Z', 'dec'], ['2027-06-21T14:10:34Z', 'jun'], ['2027-12-22T02:42:19Z', 'dec'],
    ['2028-06-20T20:01:43Z', 'jun'], ['2028-12-21T08:20:06Z', 'dec'], ['2029-06-21T01:48:17Z', 'jun'],
    ['2029-12-21T14:14:10Z', 'dec'], ['2030-06-21T07:31:13Z', 'jun'], ['2030-12-21T20:09:36Z', 'dec'],
    ['2031-06-21T13:17:00Z', 'jun'], ['2031-12-22T01:55:48Z', 'dec'], ['2032-06-20T19:08:39Z', 'jun'],
    ['2032-12-21T07:56:04Z', 'dec'], ['2033-06-21T01:00:57Z', 'jun'], ['2033-12-21T13:45:29Z', 'dec'],
    ['2034-06-21T06:44:18Z', 'jun'], ['2034-12-21T19:34:10Z', 'dec'], ['2035-06-21T12:32:55Z', 'jun'],
    ['2035-12-22T01:30:53Z', 'dec'], ['2036-06-20T18:31:39Z', 'jun'], ['2036-12-21T07:12:50Z', 'dec']
  ];
  var HALF_DAY = 12 * 3600 * 1000;
  var TILT = 23.44;
  var MOON_IMG = '/assets/65d5e771747b3670dcaa271a5a85ddc8.png';
  var RAVEN_IMG = '/assets/raven-perched.svg';

  function turnNear(now) {
    var best = null;
    for (var i = 0; i < TURNS.length; i++) {
      var t = Date.parse(TURNS[i][0]);
      if (!best || Math.abs(t - now) < Math.abs(best.at - now)) best = { at: t, kind: TURNS[i][1], key: TURNS[i][0].slice(0, 7) };
    }
    return best;
  }
  function nextTurn(now) {
    for (var i = 0; i < TURNS.length; i++) {
      var t = Date.parse(TURNS[i][0]);
      if (t > now - HALF_DAY) return { at: t, kind: TURNS[i][1], key: TURNS[i][0].slice(0, 7) };
    }
    return turnNear(now);
  }

  function whenLine(turn, film) {
    var d = new Date(turn.at);
    try {
      if (film) {
        var utc = d.toLocaleString('en-US', { timeZone: 'UTC', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false });
        var pac = d.toLocaleString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit' });
        return { big: utc.replace(' at ', ', ') + ' UTC', small: pac + ' in California · wherever you are, the same moment' };
      }
      var day = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
      var time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
      return { big: day + ', ' + time, small: 'your time · the same moment everywhere on Earth' };
    } catch (e) {
      return { big: d.toUTCString(), small: 'the same moment everywhere on Earth' };
    }
  }

  // ---- What Raven says, a few words at a time ----
  function beatsFor(turn, film) {
    var dec = turn.kind === 'dec';
    var north = dec ? 'winter' : 'summer', south = dec ? 'summer' : 'winter';
    var w = whenLine(turn, film);
    return [
      { d: 7, say: 'Good present to you. I’m Raven, perched on Moon. Let’s look back at Earth together.' },
      { d: 9, say: 'Earth leans, about 23 degrees, all the way round Sun. Today the lean reaches its turning point: the solstice.', show: 'axis' },
      { d: 9, say: dec
        ? 'In the north, it’s the winter solstice: the longest night of the year. Near the North Pole, Sun doesn’t rise at all.'
        : 'In the north, it’s the summer solstice: the longest day of the year. Near the North Pole, Sun doesn’t set at all.', show: 'north' },
      { d: 9, say: dec
        ? 'In the south, it’s the summer solstice: the longest day. Near the South Pole, Sun doesn’t set.'
        : 'In the south, it’s the winter solstice: the longest night. Near the South Pole, Sun doesn’t rise.', show: 'south' },
      { d: 9, say: dec
        ? 'After this moment, the light begins returning to the north, and easing in the south.'
        : 'After this moment, the light begins easing in the north, and returning to the south.', show: 'time', when: w },
      { d: 9, say: 'For a few days, Sun seems to pause, rising and setting in almost the same place. That’s what solstice means: Sun standing still.', show: 'pause' },
      { d: 10, say: dec
        ? 'All of life keeps time with this lean. Seeds rest under northern snow, while Arctic terns feast in the long southern light. Every Being is moving with the seasons, and so are we.'
        : 'All of life keeps time with this lean. Arctic terns raise their young under the midnight sun, while seeds rest under southern frost. Every Being is moving with the seasons, and so are we.', show: 'life' },
      { d: 9, say: 'For thousands of years, people have gathered at this turning, to keep vigil through the long night, or to celebrate the long day. We belong to this rhythm too.', show: 'fires' },
      { d: 9, say: 'The Relational River is a place to wander at your own pace: to slow down, to meet the Beings who share your place, and to find others tending theirs.', show: 'river' },
      { d: 10, say: 'This Solstice, the River offers the Becoming Quest: a few small gestures, as gentle or as deep as you like. Will you join me?', show: 'invite' }
    ].map(function (b) { b.north = north; b.south = south; return b; });
  }

  // ---- Small helpers ----
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function seeded(n) { var s = n; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function reduceMotion() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function loadGeo(film, cb) {
    if (window.RRGeo) return cb();
    var s = document.createElement('script');
    s.src = film ? '/js/solstice-geo-50m.js' : '/js/solstice-geo.js?v=1';
    s.onload = cb;
    s.onerror = function () {
      if (film) { s.remove(); loadGeo(false, cb); } else cb();
    };
    document.head.appendChild(s);
  }

  var CSS =
    '.rrs{position:fixed;inset:0;z-index:2000;background:#060A1C;color:#FBF7EF;font-family:Jost,sans-serif;overflow:hidden;opacity:0;transition:opacity 1.2s ease}' +
    '.rrs.on{opacity:1}' +
    '.rrs canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '.rrs-moon{position:absolute;border-radius:50%;box-shadow:0 0 60px rgba(246,231,184,.35)}' +
    '.rrs-raven{position:absolute;transform-origin:50% 100%;filter:drop-shadow(0 0 8px rgba(246,231,184,.55))}' +
    '.rrs-card{position:absolute;box-sizing:border-box;background:#FBF7EF;color:#2F2B28;padding:18px 22px 20px;border-radius:18px 22px 16px 24px;box-shadow:0 10px 40px rgba(0,0,0,.35);transition:opacity .6s ease}' +
    '.rrs-who{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#5B4F87;margin:0 0 4px;font-weight:500}' +
    '.rrs-say{margin:0;font-size:19px;line-height:1.45}' +
    '.rrs-when{position:absolute;font-family:"Averia Serif Libre",Georgia,serif;font-weight:700;color:#F6E7B8;text-shadow:0 2px 12px rgba(0,0,0,.6)}' +
    '.rrs-when small{display:block;font-family:Jost,sans-serif;font-weight:400;color:#DCE3F5;font-size:.45em;margin-top:4px}' +
    '.rrs-bar{position:absolute;left:12px;right:12px;bottom:10px;display:flex;align-items:center;gap:6px 10px;justify-content:center;flex-wrap:wrap}' +
    '.rrs-dots{display:flex;justify-content:center}' +
    '@media (max-width:620px){.rrs-dots{order:-1;flex-basis:100%}}' +
    '.rrs:focus{outline:none}' +
    '.rrs-dot{width:28px;height:44px;border:0;background:transparent;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}' +
    '.rrs-dot span{width:9px;height:9px;border-radius:50%;background:rgba(220,227,245,.35);display:block}' +
    '.rrs-dot[aria-current="step"] span{background:#F6E7B8;width:12px;height:12px}' +
    '.rrs-btn{font-family:Jost,sans-serif;font-size:15px;color:#FBF7EF;background:rgba(251,247,239,.08);border:1px solid rgba(251,247,239,.5);border-radius:12px 16px 12px 14px;min-height:44px;padding:8px 16px;cursor:pointer}' +
    '.rrs-btn:focus-visible,.rrs-dot:focus-visible,.rrs-go:focus-visible{outline:3px solid #F6E7B8;outline-offset:2px}' +
    '.rrs-close{position:absolute;top:12px;left:12px;font-size:15px}' +
    '.rrs-gos{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}' +
    '.rrs-go{font-family:"Averia Serif Libre",Georgia,serif;font-weight:700;font-size:17px;color:#2F2B28;background:#F2D3BC;border:1.5px solid #2F2B28;border-radius:14px 18px 12px 16px;padding:10px 18px;min-height:48px;display:inline-flex;align-items:center;text-decoration:none;cursor:pointer}' +
    '.rrs-go.soft{background:#CFE1E4}' +
    '.rrs-url{white-space:nowrap;margin:12px 0 0;font-family:"Averia Serif Libre",Georgia,serif;font-weight:700;font-size:21px;color:#5B4F87}' +
    '.rrs-film .rrs-bar,.rrs-film .rrs-close{display:none}.rrs-film,.rrs-film .rrs-card{transition:none}';

  // ---- The moment itself ----
  function Moment(opts) {
    var self = this;
    this.film = !!opts.film;
    this.still = !this.film && reduceMotion();
    this.page = !!opts.page;
    this.turn = opts.turn;
    this.beats = beatsFor(this.turn, this.film);
    this.total = 0;
    this.starts = this.beats.map(function (b) { var s = self.total; self.total += b.d; return s; });
    this.t = 0;
    this.playing = !this.still;
    this.lastNow = 0;
    this.beatShown = -1;

    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var el = this.el = document.createElement('div');
    el.className = 'rrs' + (this.film ? ' rrs-film' : '');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'The Solstice, seen from Moon, with Raven');
    el.innerHTML =
      '<canvas aria-hidden="true"></canvas>' +
      '<img class="rrs-moon" src="' + MOON_IMG + '" alt="">' +
      '<img class="rrs-raven" src="' + RAVEN_IMG + '" alt="">' +
      '<div class="rrs-when" aria-hidden="true" style="opacity:0"></div>' +
      '<div class="rrs-card"><p class="rrs-who">Raven</p><p class="rrs-say" aria-live="polite"></p><div class="rrs-end" hidden></div></div>' +
      '<button type="button" class="rrs-btn rrs-close">' + (this.page ? '← Into the River' : 'Close · into the River') + '</button>' +
      '<div class="rrs-bar"><button type="button" class="rrs-btn rrs-back">‹ Back</button><span class="rrs-dots"></span><button type="button" class="rrs-btn rrs-play"></button><button type="button" class="rrs-btn rrs-next">Next ›</button></div>';
    document.body.appendChild(el);
    this.canvas = el.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.moon = el.querySelector('.rrs-moon');
    this.raven = el.querySelector('.rrs-raven');
    this.card = el.querySelector('.rrs-card');
    this.sayEl = el.querySelector('.rrs-say');
    this.endEl = el.querySelector('.rrs-end');
    this.whenEl = el.querySelector('.rrs-when');
    var dots = el.querySelector('.rrs-dots');
    this.dots = this.beats.map(function (b, i) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'rrs-dot'; d.innerHTML = '<span></span>';
      d.setAttribute('aria-label', 'Part ' + (i + 1) + ' of ' + self.beats.length);
      d.onclick = function () { self.seek(self.starts[i] + 0.01); };
      dots.appendChild(d);
      return d;
    });
    this.playBtn = el.querySelector('.rrs-play');
    this.playBtn.onclick = function () { self.playing = !self.playing; if (self.playing && self.t >= self.total - 0.05) self.t = 0; self.syncPlay(); };
    el.querySelector('.rrs-next').onclick = function () { var i = self.beatAt(self.t); self.seek(self.starts[Math.min(self.beats.length - 1, i + 1)] + 0.01); };
    el.querySelector('.rrs-back').onclick = function () { var i = self.beatAt(self.t); self.seek(self.starts[Math.max(0, i - 1)] + 0.01); };
    el.querySelector('.rrs-close').onclick = function () { self.close(); };
    this.onKey = function (e) { if (e.key === 'Escape') self.close(); };
    document.addEventListener('keydown', this.onKey);
    this.onResize = function () { self.layout(); self.draw(); };
    window.addEventListener('resize', this.onResize);

    this.stars = [];
    var r = seeded(23);
    for (var i = 0; i < 260; i++) this.stars.push([r(), r(), 0.3 + r() * 1.3, r() * 6.28, r()]);

    this.syncPlay();
    this.layout();
    this.draw();
    requestAnimationFrame(function () { el.classList.add('on'); });
    el.tabIndex = -1;
    try { el.focus({ preventScroll: true }); } catch (e) {}
    this.prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    if (!this.film) this.loop();
  }

  Moment.prototype.syncPlay = function () {
    this.playBtn.textContent = this.playing ? 'Pause' : (this.t >= this.total - 0.05 ? 'Play again' : 'Play');
    this.playBtn.setAttribute('aria-pressed', this.playing ? 'false' : 'true');
  };
  Moment.prototype.beatAt = function (t) {
    for (var i = this.starts.length - 1; i >= 0; i--) if (t >= this.starts[i]) return i;
    return 0;
  };
  Moment.prototype.seek = function (t) {
    this.t = clamp(t, 0, this.total);
    if (this.still) this.playing = false;
    this.syncPlay();
    this.draw();
  };
  Moment.prototype.loop = function () {
    var self = this;
    function frame(now) {
      if (self.closed) return;
      var dt = self.lastNow ? Math.min(0.1, (now - self.lastNow) / 1000) : 0;
      self.lastNow = now;
      if (self.playing) {
        self.t += dt;
        // Each part rests at its end until the next is chosen, with Reduce Motion
        if (self.t >= self.total) { self.t = self.total; self.playing = false; self.syncPlay(); }
      }
      self.draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
  Moment.prototype.close = function () {
    this.closed = true;
    document.removeEventListener('keydown', this.onKey);
    window.removeEventListener('resize', this.onResize);
    document.documentElement.style.overflow = this.prevOverflow || '';
    var el = this.el;
    el.classList.remove('on');
    setTimeout(function () { el.remove(); }, 900);
    if (this.page) location.href = '/flow';
  };

  // Where everything sits, for wide screens, squares and phones.
  Moment.prototype.layout = function () {
    var W = this.el.clientWidth || window.innerWidth, H = this.el.clientHeight || window.innerHeight;
    var dpr = this.film ? 1 : Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.W = W; this.H = H;
    var wide = W / H > 1.25, m = Math.min(W, H);
    var L = this.L = { wide: wide };
    var moonD = wide ? m * 0.2 : m * 0.2;
    L.moon = { x: W - moonD - (wide ? W * 0.05 : m * 0.05), y: wide ? H * 0.1 : m * 0.11, d: moonD };
    if (wide) {
      L.earth = { x: W * 0.36, y: H * 0.54, r: H * 0.33 };
      L.card = { left: W * 0.6, top: L.moon.y + moonD + H * 0.05, width: W * 0.35 };
      L.when = { x: W * 0.05, y: H * 0.07, size: Math.max(22, H * 0.045) };
    } else {
      L.earth = { x: W * 0.44, y: H * (W / H > 0.9 ? 0.45 : 0.4), r: m * (W / H > 0.9 ? 0.27 : 0.34) };
      L.card = { left: m * 0.05, bottom: this.film ? H * 0.04 : (W <= 620 ? 116 : 70), width: W - m * 0.1 };
      L.when = { x: m * 0.05, y: this.film ? m * 0.06 : 70, size: Math.max(20, m * 0.045) };
    }
    this.moon.style.cssText = 'left:' + L.moon.x + 'px;top:' + L.moon.y + 'px;width:' + moonD + 'px;height:' + moonD + 'px';
    var rw = moonD * 0.72;
    this.ravenBase = { left: L.moon.x + moonD * 0.14, top: L.moon.y - rw * 1.074 * 0.8, w: rw };
    var c = L.card, cs = this.card.style;
    cs.left = c.left + 'px'; cs.width = c.width + 'px';
    cs.top = c.top != null ? c.top + 'px' : 'auto';
    cs.bottom = c.bottom != null ? c.bottom + 'px' : 'auto';
    var fs = this.film ? (wide ? H * 0.034 : m * 0.036) : clamp(m * 0.032, 16, 22);
    this.sayEl.style.fontSize = fs + 'px';
    this.card.querySelector('.rrs-who').style.fontSize = Math.max(12, fs * 0.62) + 'px';
    if (this.film) cs.padding = (fs * 0.9) + 'px ' + (fs * 1.1) + 'px';
    this.whenEl.style.cssText = 'left:' + L.when.x + 'px;top:' + L.when.y + 'px;font-size:' + L.when.size + 'px;max-width:' + (wide ? W * 0.5 : W * 0.6) + 'px;opacity:' + (this.whenEl.style.opacity || 0);
    this.proj = null;
  };

  // view: how far to tip Earth toward us (degrees), so a polar circle can be seen more fully
  Moment.prototype.projection = function (spin, cx, cy, r, view) {
    var G = window.RRGeo;
    if (!G) return null;
    var lean = this.turn.kind === 'dec' ? -TILT : TILT; // December: the north leans away from Sun (Sun is to the left)
    return G.geoOrthographic().clipAngle(90).precision(0.5).scale(r).translate([cx, cy]).rotate([spin, view || 0, lean]);
  };

  Moment.prototype.draw = function () {
    var ctx = this.ctx, W = this.W, H = this.H, t = this.t, L = this.L, G = window.RRGeo;
    var i = this.beatAt(t), b = this.beats[i], local = t - this.starts[i];
    var show = {};
    for (var k = 0; k <= i; k++) if (this.beats[k].show) show[this.beats[k].show] = this.starts[k];
    function since(name) { return show[name] == null ? -1 : t - show[name]; }
    function fadeIn(name, dur) { var s = since(name); return s < 0 ? 0 : ease(s / (dur || 1.5)); }
    // How strongly a part is drawn: in while it is told, gently out after
    function during(name, keep) {
      var s = since(name); if (s < 0) return 0;
      var idx = -1; for (var q = 0; q < this.beats.length; q++) if (this.beats[q].show === name) idx = q;
      var end = this.starts[idx] + this.beats[idx].d + (keep || 0);
      return Math.min(ease(s / 1.5), 1 - ease((t - end) / 1.5));
    }
    during = during.bind(this);

    // Earth, drifting up and smaller as the River appears
    var riverIn = fadeIn('river', 3);
    var E = { x: L.earth.x, y: L.earth.y, r: L.earth.r };
    if (riverIn > 0) {
      E.r = L.earth.r * (1 - 0.35 * riverIn);
      E.y = L.earth.y - (L.wide ? H * 0.1 : H * 0.08) * riverIn;
    }
    var intro = this.film ? ease(t / 2.5) : 1;

    // Space
    ctx.clearRect(0, 0, W, H);
    var bg = ctx.createRadialGradient(W * 0.4, H * 0.5, 0, W * 0.4, H * 0.5, Math.max(W, H) * 0.8);
    bg.addColorStop(0, '#101A3A'); bg.addColorStop(1, '#04060F');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (var s = 0; s < this.stars.length; s++) {
      var a = this.stars[s], tw = this.still ? 0.8 : 0.55 + 0.45 * Math.sin(t * (0.6 + a[4]) + a[3]);
      ctx.globalAlpha = tw * (0.35 + 0.5 * a[4]) * intro;
      ctx.fillStyle = '#FBF7EF';
      ctx.beginPath(); ctx.arc(a[0] * W, a[1] * H, a[2], 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Sun's light, from far off to the left
    var sun = ctx.createRadialGradient(-W * 0.12, E.y, 0, -W * 0.12, E.y, W * 0.55);
    sun.addColorStop(0, 'rgba(255,240,200,.9)'); sun.addColorStop(0.12, 'rgba(255,226,160,.45)'); sun.addColorStop(0.4, 'rgba(255,214,150,.12)'); sun.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H);

    // Earth turning: one slow turn every 90 seconds or so (still with Reduce Motion)
    var spin = this.still ? 100 : 100 - t * 4;
    var dec = this.turn.kind === 'dec';
    var nA = during('north', 0), sA = during('south', 0);
    var view = -14 * nA + 14 * sA;
    var P = this.projection(spin, E.x, E.y, E.r, view);
    var path = P ? G.geoPath(P, ctx) : null;
    // Where Sun is overhead: the point of Earth facing Sun, worked out from a side-on view
    var P0 = this.projection(spin, E.x, E.y, E.r, 0);
    var sub = P0 ? P0.invert([E.x - E.r * 0.9999, E.y]) : null;
    var anti = sub ? [sub[0] + 180, -sub[1]] : null;

    // Air glow
    var glow = ctx.createRadialGradient(E.x, E.y, E.r * 0.95, E.x, E.y, E.r * 1.12);
    glow.addColorStop(0, 'rgba(140,190,255,.45)'); glow.addColorStop(1, 'rgba(140,190,255,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(E.x, E.y, E.r * 1.12, 0, 6.283); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(E.x, E.y, E.r, 0, 6.283); ctx.clip();
    var sea = ctx.createRadialGradient(E.x - E.r * 0.4, E.y - E.r * 0.3, E.r * 0.1, E.x, E.y, E.r);
    sea.addColorStop(0, '#3C7FC0'); sea.addColorStop(1, '#173E78');
    ctx.fillStyle = sea; ctx.fillRect(E.x - E.r, E.y - E.r, E.r * 2, E.r * 2);
    if (path) {
      ctx.beginPath(); path(G.geoGraticule10()); ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); path(G.land); ctx.fillStyle = '#6E9A5B'; ctx.fill();
      ctx.strokeStyle = 'rgba(30,50,30,.35)'; ctx.lineWidth = 0.7; ctx.stroke();
      // Ice at the poles
      ctx.beginPath(); path(G.geoCircle().center([0, 90]).radius(8)()); ctx.fillStyle = 'rgba(240,246,255,.75)'; ctx.fill();
      ctx.beginPath(); path(G.geoCircle().center([0, -90]).radius(18)()); ctx.fillStyle = 'rgba(240,246,255,.8)'; ctx.fill();
    }
    // Night: the half turned away from Sun, with a soft edge
    if (path && anti) {
      for (var nr = 81; nr <= 99; nr += 1) {
        ctx.beginPath(); path(G.geoCircle().center(anti).radius(nr).precision(2)());
        ctx.fillStyle = 'rgba(4,8,26,.068)'; ctx.fill();
      }
    } else {
      var night = ctx.createLinearGradient(E.x - E.r * 0.06, 0, E.x + E.r * 0.14, 0);
      night.addColorStop(0, 'rgba(4,8,26,0)'); night.addColorStop(1, 'rgba(4,8,26,.8)');
      ctx.fillStyle = night; ctx.fillRect(E.x - E.r, E.y - E.r, E.r * 2, E.r * 2);
    }
    var day = ctx.createRadialGradient(E.x - E.r * 0.55, E.y, 0, E.x - E.r * 0.55, E.y, E.r * 0.9);
    day.addColorStop(0, 'rgba(255,240,200,.18)'); day.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = day; ctx.fillRect(E.x - E.r, E.y - E.r, E.r * 2, E.r * 2);

    // The polar circles: the long night and the long day
    if (path && nA > 0) {
      ctx.globalAlpha = nA;
      ctx.beginPath(); path(G.geoCircle().center([0, 90]).radius(TILT)());
      ctx.fillStyle = dec ? 'rgba(120,150,255,.42)' : 'rgba(255,214,120,.45)'; ctx.fill();
      ctx.strokeStyle = dec ? '#9DB4FF' : '#F6D27A'; ctx.lineWidth = 3; ctx.stroke();
    }
    if (path && sA > 0) {
      ctx.globalAlpha = sA;
      ctx.beginPath(); path(G.geoCircle().center([0, -90]).radius(TILT)());
      ctx.fillStyle = dec ? 'rgba(255,214,120,.45)' : 'rgba(120,150,255,.42)'; ctx.fill();
      ctx.strokeStyle = dec ? '#F6D27A' : '#9DB4FF'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // People gathering at the turning: small lights along the edge of night
    var fA = during('fires', 0);
    if (fA > 0) {
      var r2 = seeded(7);
      for (var f = 0; f < 44; f++) {
        var yy = (r2() * 2 - 1) * 0.92, xx = E.x + E.r * (0.02 + r2() * 0.12);
        var yv = E.y + yy * E.r;
        if (Math.abs(xx - E.x) > Math.sqrt(1 - yy * yy) * E.r) continue;
        var fl = this.still ? 1 : 0.6 + 0.4 * Math.sin(t * 3 + f);
        ctx.globalAlpha = fA * fl;
        var fg = ctx.createRadialGradient(xx, yv, 0, xx, yv, E.r * 0.035);
        fg.addColorStop(0, 'rgba(255,214,140,1)'); fg.addColorStop(1, 'rgba(255,180,90,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(xx, yv, E.r * 0.035, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    var lean = (dec ? TILT : -TILT) * Math.PI / 180;
    var fsz = Math.max(13, Math.min(W, H) * 0.026);
    ctx.font = '500 ' + fsz + 'px Jost, sans-serif';
    ctx.textBaseline = 'middle';

    // Earth's lean: the axis, straight up for comparison, and the angle between
    var axA = during('axis', 18);
    if (axA > 0) {
      ctx.save();
      ctx.globalAlpha = axA;
      var ext = E.r * 1.28;
      ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(220,227,245,.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(E.x, E.y - ext); ctx.lineTo(E.x, E.y + ext); ctx.stroke();
      ctx.setLineDash([]); ctx.strokeStyle = '#F6E7B8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(E.x - Math.sin(lean) * ext, E.y + Math.cos(lean) * ext); ctx.lineTo(E.x + Math.sin(lean) * ext, E.y - Math.cos(lean) * ext); ctx.stroke();
      ctx.beginPath(); ctx.arc(E.x, E.y, ext * 0.92, -Math.PI / 2, -Math.PI / 2 + lean, lean < 0); ctx.stroke();
      ctx.fillStyle = '#F6E7B8';
      ctx.textAlign = 'left';
      ctx.fillText('23.4°', E.x + (lean > 0 ? 1 : -1) * ext * 0.24 - (lean > 0 ? 0 : fsz * 2.6), E.y - ext * 1.0);
      ctx.fillStyle = 'rgba(255,236,190,.9)';
      ctx.fillText('← Sunlight', Math.max(12, E.x - E.r * 1.95), E.y);
      ctx.restore();
    }
    // Labels for the two halves
    // On tall screens labels sit at the left, on a soft dark backing so they read over Earth
    function label(text, x, y, color, alpha, align) {
      if (alpha <= 0) return;
      ctx.globalAlpha = alpha;
      if (!L.wide) {
        var tw = ctx.measureText(text).width, pad = fsz * 0.45;
        ctx.fillStyle = 'rgba(6,10,28,.72)';
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - pad, y - fsz * 0.85, tw + pad * 2, fsz * 1.7, fsz * 0.6) : ctx.rect(x - pad, y - fsz * 0.85, tw + pad * 2, fsz * 1.7); ctx.fill();
      }
      ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(text, x, y); ctx.globalAlpha = 1;
    }
    var labelX = L.wide ? E.x + E.r * 1.18 : Math.min(W, H) * 0.05 + fsz * 0.45;
    var la = 'left';
    label(dec ? 'North: longest night' : 'North: longest day', labelX, E.y - E.r * 0.95, dec ? '#C9D6FF' : '#F6D27A', nA, la);
    label(dec ? 'South: longest day' : 'South: longest night', labelX, E.y + E.r * 0.95, dec ? '#F6D27A' : '#C9D6FF', sA, la);

    // Sun standing still: sunrise along the horizon, slowing, pausing, turning back
    var pA = during('pause', 0);
    if (pA > 0) {
      ctx.save(); ctx.globalAlpha = pA;
      var bw = L.wide ? W * 0.3 : W * 0.5, bx = L.wide ? W * 0.62 : Math.min(W, H) * 0.05;
      var by = L.wide ? H * 0.8 : L.when.y + fsz * 1.6;
      ctx.strokeStyle = 'rgba(220,227,245,.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
      var ps = since('pause'), steps = 11;
      for (var d = 0; d < steps; d++) {
        var u = (d - (steps - 1)) / (steps - 1); // -1 .. 0
        var pos = 1 - u * u; // slows as it nears the turning
        var appear = clamp((ps - 1 - d * 0.45) / 0.4, 0, 1);
        if (appear <= 0) continue;
        ctx.globalAlpha = pA * appear * (d === steps - 1 ? 1 : 0.55);
        ctx.fillStyle = '#F6C86A';
        ctx.beginPath(); ctx.arc(bx + bw * (0.08 + 0.84 * pos), by - 2, d === steps - 1 ? fsz * 0.9 : fsz * 0.45, Math.PI, 0); ctx.fill();
      }
      ctx.globalAlpha = pA; ctx.fillStyle = '#DCE3F5'; ctx.textAlign = 'left';
      ctx.fillText('Where Sun rises, day by day', bx, by + fsz * 1.3);
      ctx.restore();
    }

    // Life keeping time: an Arctic tern on the long way, seeds resting, a bloom in the sea
    var lA = during('life', 0);
    if (lA > 0) {
      ctx.save(); ctx.globalAlpha = lA;
      var ls = since('life');
      var p0 = { x: E.x + Math.sin(lean) * E.r * 0.95, y: E.y - E.r * 1.05 };
      var p2 = { x: E.x - Math.sin(lean) * E.r * 0.95, y: E.y + E.r * 1.05 };
      var p1 = { x: E.x - E.r * 1.75, y: E.y };
      ctx.setLineDash([3, 9]); ctx.strokeStyle = 'rgba(251,247,239,.85)'; ctx.lineWidth = 3;
      var dir = dec ? 1 : -1; // December: terns are in the far south; June: in the far north
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y); ctx.stroke(); ctx.setLineDash([]);
      var u2 = clamp(ls / 7, 0, 1); u2 = ease(u2); if (dir < 0) u2 = 1 - u2;
      var bxp = (1 - u2) * (1 - u2) * p0.x + 2 * (1 - u2) * u2 * p1.x + u2 * u2 * p2.x;
      var byp = (1 - u2) * (1 - u2) * p0.y + 2 * (1 - u2) * u2 * p1.y + u2 * u2 * p2.y;
      var flap = this.still ? 0.5 : Math.sin(t * 9) * 0.5 + 0.5, bs = Math.max(14, E.r * 0.11);
      ctx.strokeStyle = '#FBF7EF'; ctx.lineWidth = Math.max(3, bs * 0.16); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bxp - bs, byp - bs * (0.2 + 0.5 * flap)); ctx.quadraticCurveTo(bxp - bs * 0.4, byp - bs * 0.1, bxp, byp);
      ctx.quadraticCurveTo(bxp + bs * 0.4, byp - bs * 0.1, bxp + bs, byp - bs * (0.2 + 0.5 * flap)); ctx.stroke();
      ctx.fillStyle = '#FBF7EF'; ctx.textAlign = 'right';
      var tx = Math.max(fsz * 7, p1.x + E.r * 0.25);
      ctx.fillText('Arctic tern', tx, E.y + (dec ? E.r * 0.5 : -E.r * 0.5));
      label(dec ? 'Seeds resting under snow' : 'Midnight sun, young terns', labelX, E.y - E.r * 0.8, '#C9D6FF', 1, la);
      label(dec ? 'Long light, the sea in bloom' : 'Seeds resting under frost', labelX, E.y + E.r * 0.8, '#F6D27A', 1, la);
      ctx.restore();
    }

    // The Relational River: a ribbon of light flowing down from Earth
    if (riverIn > 0) {
      ctx.save();
      var top = E.y + E.r * 0.98, bottom = L.wide ? H + 20 : (H - (this.card.offsetHeight || 0) - 80);
      var len = (bottom - top) * ease(since('river') / 4);
      ctx.lineCap = 'round';
      for (var w = 0; w < 3; w++) {
        ctx.beginPath();
        for (var yy2 = 0; yy2 <= len; yy2 += 4) {
          var xx2 = E.x + Math.sin(yy2 / (H * 0.09) + w * 0.35 - (this.still ? 0 : t * 0.8)) * E.r * 0.3 * (yy2 / Math.max(1, bottom - top) + 0.15);
          if (yy2 === 0) ctx.moveTo(xx2, top + yy2); else ctx.lineTo(xx2, top + yy2);
        }
        ctx.strokeStyle = ['rgba(150,200,255,.35)', 'rgba(207,225,228,.85)', 'rgba(246,231,184,.7)'][w];
        ctx.lineWidth = [22, 7, 3][w] * Math.max(1, E.r / 220);
        ctx.shadowColor = 'rgba(150,200,255,.8)'; ctx.shadowBlur = w === 0 ? 30 : 10;
        ctx.stroke();
      }
      // a few sparks of light travelling downstream
      ctx.shadowBlur = 12;
      for (var sp = 0; sp < 14; sp++) {
        var yy3 = ((sp / 14 + (this.still ? 0 : t * 0.05)) % 1) * len;
        var xx3 = E.x + Math.sin(yy3 / (H * 0.09) + 0.35 - (this.still ? 0 : t * 0.8)) * E.r * 0.3 * (yy3 / Math.max(1, bottom - top) + 0.15);
        ctx.fillStyle = 'rgba(251,247,239,.9)';
        ctx.beginPath(); ctx.arc(xx3, top + yy3, Math.max(2, E.r / 90), 0, 6.283); ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = ease((since('river') - 2) / 2);
      ctx.fillStyle = '#F6E7B8'; ctx.textAlign = L.wide ? 'left' : 'right';
      ctx.font = '700 ' + (fsz * 1.25) + 'px "Averia Serif Libre", Georgia, serif';
      ctx.fillText('The Relational River', L.wide ? E.x + E.r * 0.5 : W - Math.min(W, H) * 0.05, top + Math.min(len, (bottom - top)) * 0.5);
      ctx.restore();
    }

    // Moon and Raven
    var M = L.moon;
    this.moon.style.opacity = String(intro);
    var rb = this.ravenBase, sway = this.still ? 0 : Math.sin(t * 1.3) * 2.5;
    this.raven.style.cssText = 'left:' + rb.left + 'px;top:' + rb.top + 'px;width:' + rb.w + 'px;opacity:' + intro + ';transform:scaleX(-1) rotate(' + sway + 'deg)';

    // The moment of turning, in time
    var tA = during('time', L.wide ? 9 : 0);
    var wb = this.beats[4];
    if (this.whenEl.dataset.k !== '1' && wb.when) { this.whenEl.innerHTML = wb.when.big + '<small>' + wb.when.small + '</small>'; this.whenEl.dataset.k = '1'; }
    this.whenEl.style.opacity = String(tA);

    // Raven's words
    var cardA = this.film ? Math.min(ease((local - 0.2) / 0.8), 1 - ease((local - b.d + 0.6) / 0.6)) : 1;
    if (i === this.beats.length - 1) cardA = this.film ? ease((local - 0.2) / 0.8) : 1;
    if (i === 0 && this.film) cardA = Math.min(cardA, ease((t - 1.8) / 1));
    this.card.style.opacity = String(cardA);
    if (this.beatShown !== i) {
      this.beatShown = i;
      this.sayEl.textContent = b.say;
      this.dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      var last = i === this.beats.length - 1;
      this.endEl.hidden = !last;
      if (last && !this.endEl.dataset.k) {
        this.endEl.dataset.k = '1';
        this.endEl.innerHTML = this.film
          ? '<p class="rrs-url">relationalriver.org/becoming-quest</p>'
          : '<div class="rrs-gos"><a class="rrs-go" href="/becoming-quest">Join the Becoming Quest</a><a class="rrs-go soft" href="/flow">Wander the River</a></div>';
        var self = this;
        this.endEl.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { document.documentElement.style.overflow = self.prevOverflow || ''; }); });
        if (this.film) this.endEl.querySelector('.rrs-url').style.fontSize = (parseFloat(this.sayEl.style.fontSize) * 0.95) + 'px';
      }
    }
  };

  // ---- When to show ----
  var shown = null;
  function show(opts) {
    if (shown && !shown.closed) return shown;
    opts = opts || {};
    var now = Date.now();
    var turn = opts.turn || (opts.film ? turnNear(now) : nextTurn(now));
    loadGeo(!!opts.film, function () { shown = new Moment({ turn: turn, film: opts.film, page: opts.page }); if (opts.ready) opts.ready(shown); });
  }

  function seenKey(turn) { return 'rr-solstice-' + turn.key; }
  function maybeShow() {
    var q = '';
    try { q = location.search || ''; } catch (e) {}
    if (/[?&]solstice=1/.test(q)) return show();
    if (/^\/solstice\/?$/.test(location.pathname)) return;
    var now = Date.now(), turn = turnNear(now);
    if (Math.abs(now - turn.at) > HALF_DAY) return;
    try {
      if (localStorage.getItem(seenKey(turn))) return;
      localStorage.setItem(seenKey(turn), '1');
    } catch (e) { /* without storage, it simply shows once per page load */ }
    show({ turn: turn });
  }

  window.RRSolstice = {
    show: show,
    seek: function (t) { if (shown) shown.seek(t); },
    total: function () { return shown ? shown.total : 0; },
    turns: TURNS
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maybeShow); else maybeShow();
})();
