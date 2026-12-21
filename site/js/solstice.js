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

  // [moment (UTC), which solstice, how much of Moon is lit then, 1 waxing / -1 waning] (astronomy-engine)
  var TURNS = [
    ['2026-12-21T20:50:22Z', 'dec', 0.927, 1], ['2027-06-21T14:10:34Z', 'jun', 0.941, -1], ['2027-12-22T02:42:19Z', 'dec', 0.315, -1],
    ['2028-06-20T20:01:43Z', 'jun', 0.047, -1], ['2028-12-21T08:20:06Z', 'dec', 0.267, 1], ['2029-06-21T01:48:17Z', 'jun', 0.689, 1],
    ['2029-12-21T14:14:10Z', 'dec', 0.996, -1], ['2030-06-21T07:31:13Z', 'jun', 0.644, -1], ['2030-12-21T20:09:36Z', 'dec', 0.121, -1],
    ['2031-06-21T13:17:00Z', 'jun', 0.025, 1], ['2031-12-22T01:55:48Z', 'dec', 0.617, 1], ['2032-06-20T19:08:39Z', 'jun', 0.908, 1],
    ['2032-12-21T07:56:04Z', 'dec', 0.81, -1], ['2033-06-21T01:00:57Z', 'jun', 0.38, -1], ['2033-12-21T13:45:29Z', 'dec', 0.002, -1],
    ['2034-06-21T06:44:18Z', 'jun', 0.275, 1], ['2034-12-21T19:34:10Z', 'dec', 0.821, 1], ['2035-06-21T12:32:55Z', 'jun', 0.994, -1],
    ['2035-12-22T01:30:53Z', 'dec', 0.461, -1], ['2036-06-20T18:31:39Z', 'jun', 0.15, -1], ['2036-12-21T07:12:50Z', 'dec', 0.123, 1]
  ];
  var HALF_DAY = 12 * 3600 * 1000;
  var FILM_TURN = '2026-12'; // the turning the recorded film was made for (js/solstice-film.js)
  var FILM_V = '1';
  var TILT = 23.44;
  var MOON_IMG = '/assets/65d5e771747b3670dcaa271a5a85ddc8.png';
  var RAVEN_IMG = '/assets/raven-perched.svg';
  var BADGE_IMG = '/assets/e60ba6b780b37c0e60f2bc53fb539523.png'; // the whole IRB badge
  var DISC_IMG = '/assets/04ec7331e1b2a5f8a98ee1510202f446.png'; // the badge's pale disc
  // The Beings of the IRB badge, as on RR's Arrival: picture, where they sit (percent of the badge: left, top,
  // width, height), how they move, and where they begin (vmin from the centre) and their first turn.
  var PIECES = [['f1306e7aa133e9a61d69a54e12e71be2', 16.16, 44.02, 26.9, 21.95, 'hop', -54, 4, -50], ['362b22c8177ebe50caacc98fe94e7294', 24.32, 16.06, 25.23, 28.85, 'slither', -52, -28, 0], ['de0e6db01dcc637a79ac9adbc2616088', 44.63, 40.63, 38.91, 41.8, 'fly', 30, 32, -8], ['bfb801c7bcdb6319b211c26434b9704b', 37.08, 19.45, 32.07, 33.76, 'walk', -2, -30, 8], ['84edbc1175d6e4202b1fc72d7aa976de', 51.82, 43.67, 20.77, 21.25, 'scuttle', 24, 4, 15], ['33636c63326920830fef8e925497408a', 25.43, 64.79, 19.6, 16.35, 'flutter', -46, 32, 25], ['eeead7f46a92c9d910b7b58d5f958678', 39.21, 49.95, 13.37, 25.9, 'swim', -16, 30, -20], ['b8a597606357285d9080ba5eb07446db', 52.18, 28.72, 28.17, 21.67, 'twinkle', 54, -28, -12], ['74e70889cead732eaeba6f453f39d988', 62.21, 23.4, 9.02, 8.78, 'sway', 34, -30, 20], ['1b8f843f3a941492fccce87512e04698', 72.29, 45.14, 6.84, 4.2, 'drip', 46, -8, 0], ['f19331838f0c8a20ee03030935c65e67', 34.14, 55.07, 7.4, 10.92, 'breathe', -27, 10, -10], ['69c69f8ffdbb055a0821f3edabeff0c3', 78.37, 44.28, 2.68, 2.68, 'drip', 60, 8, 0], ['acd144c01a20d0b08f15d24252aac5bd', 73.91, 50.2, 5.17, 3.85, 'drip', 58, 26, 0], ['91736144c59d0f0e5cbfe9c138d46968', 18.64, 17.12, 21.83, 25.33, 'twinkle', -26, -40, 10], ['6c6184a515e10944631a5b072e489b40', 52.53, 16.21, 4.51, 4.75, 'twinkle', 18, -40, 0], ['4fb34e992bd74958194ebf01261e4e65', 21.83, 41.79, 26.24, 28.17, 'twinkle', -38, -14, -15], ['5f7da01e4ef9deb955da5590c43c4de5', 52.13, 64.39, 21.53, 11.01, 'twinkle', 6, 40, 12]];
  // Raven in flight, drawn from Joe's photograph in three layers (far wing, body, near wing), as in ReBe.
  // Both wings meet the body along y 232 and beat by folding toward that line. Raven faces right.
  var RV_GRAD = '<linearGradient id="rrsRv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1D2244"/><stop offset="0.45" stop-color="#121428"/><stop offset="0.75" stop-color="#2A3772"/><stop offset="1" stop-color="#0D0E1C"/></linearGradient>';
  var RV_STROKE = ' fill="url(#rrsRv)" stroke="rgba(178,192,245,0.75)" stroke-width="3" stroke-linejoin="round"';
  var RV_FAR = 'M200.7 86.1 L199.6 90.1 L199.2 94.3 L198.2 96.8 L197.1 97.1 L195.7 95.2 L194.0 91.7 L192.6 89.5 L191.7 89.6 L191.2 92.2 L190.8 97.4 L190.0 100.6 L188.7 100.3 L187.6 99.0 L187.2 97.8 L186.2 96.7 L184.9 96.2 L184.3 97.0 L184.0 99.6 L184.1 103.5 L184.5 107.0 L184.9 110.0 L184.1 111.9 L182.6 113.5 L182.1 117.2 L182.2 122.2 L181.5 125.6 L180.2 128.0 L179.4 131.0 L178.9 134.4 L177.6 136.9 L176.0 138.8 L175.4 141.3 L175.2 144.0 L174.3 146.2 L173.0 148.3 L172.5 151.4 L172.3 155.1 L171.7 157.8 L170.7 159.6 L170.3 161.9 L170.2 164.5 L169.5 167.2 L168.6 170.0 L168.2 172.7 L168.1 175.2 L167.6 177.5 L167.0 180.1 L166.7 184.8 L166.6 190.2 L166.2 192.9 L165.6 195.0 L165.3 202.2 L165.2 212.2 L165.0 217.5 L164.6 219.1 L163.8 220.0 L162.8 221.2 L162.4 225.3 L162.4 228.6 L167.0 231.0 L176.3 232.6 L190.2 233.4 L208.8 233.4 L222.7 233.2 L231.9 232.6 L236.6 231.8 L236.5 229.8 L236.0 228.6 L235.2 227.9 L233.8 227.4 L232.1 227.2 L230.7 227.5 L229.6 228.1 L228.3 228.4 L226.9 228.2 L225.9 227.1 L224.8 225.2 L221.8 222.9 L219.6 221.7 L218.1 219.4 L217.1 216.2 L216.8 206.7 L217.8 196.9 L219.4 188.1 L220.5 178.1 L220.7 166.3 L221.0 156.1 L221.6 148.6 L221.9 140.1 L221.7 129.5 L221.2 122.0 L220.5 119.3 L219.7 119.0 L218.6 120.0 L217.6 120.7 L216.5 120.2 L214.9 114.9 L212.5 103.5 L210.6 95.5 L209.3 94.2 L208.6 95.1 L208.5 96.7 L208.1 98.1 L207.1 99.0 L206.2 99.2 L205.4 98.6 L204.6 96.3 L203.5 91.8 L202.6 88.2 L201.8 86.7 L201.1 86.1 Z';
  var RV_BODY = 'M118.1 244.4 L119.8 246.6 L122.6 248.7 L126.5 250.7 L131.7 251.7 L137.9 251.8 L144.5 250.8 L151.0 249.0 L156.3 246.9 L160.2 245.1 L162.2 244.2 L162.9 244.4 L163.7 245.3 L164.0 246.0 L167.5 246.6 L174.2 246.9 L184.0 247.1 L197.0 247.1 L206.9 246.9 L213.8 246.4 L217.8 245.8 L218.6 244.9 L221.3 243.1 L224.9 241.3 L230.8 239.3 L239.2 237.2 L242.0 236.3 L243.2 235.6 L242.7 235.1 L240.5 234.7 L237.6 234.0 L236.4 233.3 L236.1 232.1 L236.3 230.5 L236.0 228.9 L234.8 227.8 L232.5 227.4 L229.2 227.9 L226.7 227.6 L225.6 226.2 L223.5 224.1 L219.6 221.7 L216.9 219.5 L216.4 218.0 L213.2 217.4 L206.7 217.1 L197.0 216.9 L184.0 216.9 L174.2 217.1 L167.7 217.6 L164.3 218.2 L164.1 219.1 L162.7 220.3 L159.8 220.5 L154.7 219.7 L147.0 217.8 L140.3 216.4 L135.8 216.2 L131.6 217.5 L127.0 220.7 L123.8 223.9 L122.6 226.5 L121.8 228.6 L120.7 230.2 L120.1 232.0 L119.9 234.4 L119.4 236.8 L118.1 239.0 L117.2 240.8 L117.0 242.0 L117.6 243.5 Z';
  var RV_NEAR = 'M162.4 235.7 L162.5 241.8 L163.2 244.8 L163.8 245.1 L164.6 249.1 L165.0 257.4 L165.5 263.5 L166.2 265.3 L166.5 267.0 L166.3 269.9 L166.2 273.5 L166.4 277.7 L166.9 280.7 L167.6 281.9 L168.2 284.7 L168.6 290.5 L169.2 295.2 L170.2 297.6 L171.0 299.8 L171.5 302.6 L172.0 304.6 L172.7 305.6 L173.1 307.6 L173.2 311.1 L173.7 314.1 L175.0 315.9 L176.2 318.3 L177.0 321.9 L178.1 325.1 L179.8 327.1 L181.0 329.5 L181.6 332.5 L182.3 335.0 L183.6 336.3 L184.5 339.3 L184.7 344.8 L185.1 348.9 L186.1 350.3 L186.5 353.3 L186.0 359.4 L186.1 363.6 L187.2 364.5 L188.5 363.4 L189.7 360.9 L190.8 358.7 L191.8 357.4 L192.8 357.0 L193.5 357.5 L194.0 360.3 L194.1 366.1 L194.6 369.9 L195.9 370.1 L197.1 368.7 L197.9 366.4 L198.8 364.5 L200.2 363.6 L201.2 364.6 L201.7 368.0 L202.4 370.9 L203.3 372.3 L204.7 371.0 L206.4 366.4 L207.8 362.7 L208.7 361.4 L209.6 361.8 L211.0 363.6 L212.2 364.7 L213.0 364.3 L214.0 361.8 L215.3 357.0 L216.4 351.9 L216.8 347.1 L217.5 343.6 L218.5 341.8 L219.6 341.3 L220.6 342.1 L221.6 342.2 L222.3 341.1 L222.8 334.9 L222.9 322.4 L222.6 311.2 L222.0 303.8 L221.5 297.1 L221.4 290.0 L221.2 283.4 L220.5 277.8 L219.6 272.5 L218.2 267.5 L217.2 261.2 L216.7 253.3 L217.1 247.5 L218.6 244.9 L221.3 243.1 L224.9 241.3 L230.8 239.3 L239.2 237.2 L242.0 236.3 L243.2 235.6 L242.7 235.1 L240.5 234.7 L237.6 234.0 L236.4 233.3 L236.1 232.4 L236.3 231.4 L231.8 231.0 L222.6 230.7 L208.8 230.6 L190.2 230.6 L176.3 231.4 L167.0 233.1 Z';
  var RV_FLY = '<svg viewBox="0 0 323 347" overflow="visible" aria-hidden="true"><defs>' + RV_GRAD + '</defs>' +
    '<g class="rrs-far"><path d="' + RV_FAR + '"' + RV_STROKE + '/><path d="M189.8 224.8 L199.1 109.6 M207.0 224.8 L209.9 118.2" fill="none" stroke="#5E72C4" stroke-width="2" opacity="0.45" stroke-linecap="round"/></g>' +
    '<path d="' + RV_BODY + '"' + RV_STROKE + '/><path d="M162.4 227.0 L130.7 225.5 M162.4 236.3 L133.6 242.1" fill="none" stroke="#7B83B0" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>' +
    '<path d="M234.4 230.6 L247.4 231.3" stroke="#3A4A94" stroke-width="1.2" opacity="0.7"/><circle cx="227.9" cy="228.4" r="2.6" fill="#F5EEE1"/><circle cx="228.5" cy="228.4" r="1.5" fill="#050508"/>' +
    '<g class="rrs-near"><path d="' + RV_NEAR + '"' + RV_STROKE + '/><path d="M189.8 239.2 L199.1 351.5 M207.0 239.2 L209.9 344.3" fill="none" stroke="#5E72C4" stroke-width="2" opacity="0.45" stroke-linecap="round"/></g></svg>';

  function turnNear(now) {
    var best = null;
    for (var i = 0; i < TURNS.length; i++) {
      var t = Date.parse(TURNS[i][0]);
      if (!best || Math.abs(t - now) < Math.abs(best.at - now)) best = { at: t, kind: TURNS[i][1], key: TURNS[i][0].slice(0, 7), lit: TURNS[i][2], wax: TURNS[i][3] };
    }
    return best;
  }
  function nextTurn(now) {
    for (var i = 0; i < TURNS.length; i++) {
      var t = Date.parse(TURNS[i][0]);
      if (t > now - HALF_DAY) return { at: t, kind: TURNS[i][1], key: TURNS[i][0].slice(0, 7), lit: TURNS[i][2], wax: TURNS[i][3] };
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
  function beatsFor(turn, film, short) {
    var dec = turn.kind === 'dec';
    var north = dec ? 'winter' : 'summer', south = dec ? 'summer' : 'winter';
    var w = whenLine(turn, film);
    var all = [
      { d: 23.7, say: 'Good present to you, being of the human variety. I am Raven from the Relational River and ReBe. I greet you as the Solstice is upon us. But whatever does this mean?', show: 'hello' },
      { d: 11.9, say: 'Earth leans, about 23 degrees, as we continuously spin around Sun. Today the lean reaches its turning point, the solstice.', show: 'axis' },
      { d: 13.2, say: dec
        ? 'In the north, it’s the winter solstice: the longest night of the year. Near the North Pole, Sun doesn’t rise at all.'
        : 'In the north, it’s the summer solstice: the longest day of the year. Near the North Pole, Sun doesn’t set at all.', show: 'north' },
      { d: 11.9, say: dec
        ? 'In the south, it’s the summer solstice: the longest day. Near the South Pole, Sun doesn’t set. Wild, huh?'
        : 'In the south, it’s the winter solstice: the longest night. Near the South Pole, Sun doesn’t rise.', show: 'south' },
      { d: 10.1, say: dec
        ? 'After this moment, the light begins returning to the north, and easing in the south.'
        : 'After this moment, the light begins easing in the north, and returning to the south.', show: 'time', when: w },
      { d: 13.7, say: 'For a few days, Sun seems to pause, rising and setting in almost the same place. That’s what solstice means: Sun standing still.', show: 'pause' },
      { d: 18.2, say: dec
        ? 'All of life keeps time with this lean. Seeds rest under northern snow, while Arctic terns feast in the long southern light. Every Being is moving with the seasons, and so are we.'
        : 'All of life keeps time with this lean. Arctic terns raise their young under the midnight sun, while seeds rest under southern frost. Every Being is moving with the seasons, and so are we.', show: 'life' },
      { d: 16.4, say: 'For thousands of years, people have gathered at this turning, to keep vigil through the long night, or to celebrate the long day. We belong to this rhythm too.', show: 'fires' },
      { d: 13.2, say: 'And now we can better see how these cosmic transitions transform our relationships with the rest of nature and this living world.', show: 'cosmos' },
      { d: 15.9, say: 'It is all still quite a mystery, but really cool to reflect on, and remember that life is always changing and becoming anew, here and throughout the cosmos.', show: 'anew' },
      { d: 15.9, say: 'And so, IRB is pleased to invite you to the Relational River, to journey through the mystery, and maybe find others to journey with along the way, too.', show: 'river' },
      { d: 20.4, say: 'It is a place to wander at your own pace: to slow down, to meet the Beings you live among, and to find others who care and wish to be of service to mutual flourishing for all life.' },
      { d: 15.5, say: 'This Solstice, the River offers a Becoming Quest ~ a few small gestures to explore as gently or as deeply as you wish. Will you join me?', show: 'invite' },
      { d: 13, say: '', show: 'badge' }
    ];
    // The short film (about 1:15, for Reels, Stories and WhatsApp): the greeting, the lean, the gatherings and the
    // invitation, with the River flowing in under the invitation; the same recorded words, so the timings follow them
    if (short) {
      var keep = { hello: 22.6, axis: 11.9, fires: 15.6, invite: 14.4, badge: 11 };
      all = all.filter(function (b) { return keep[b.show] != null; });
      all.forEach(function (b) { b.d = keep[b.show]; if (b.show === 'invite') b.show = 'river'; });
    }
    return all.map(function (b) { b.north = north; b.south = south; return b; });
  }

  // ---- Small helpers ----
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function seeded(n) { var s = n; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function reduceMotion() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function loadGeo(film, cb) {
    if (window.RRGeo) return cb();
    var s = document.createElement('script');
    s.src = film ? '/js/solstice-geo-50m.js' : '/js/solstice-geo.js?v=2';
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
    '.rrs-card{position:absolute;box-sizing:border-box;color:#FBF7EF;background:linear-gradient(155deg,rgba(52,62,128,.86) 0%,rgba(26,30,72,.9) 55%,rgba(16,40,70,.9) 100%);border:1.5px solid rgba(246,231,184,.6);box-shadow:0 0 0 4px rgba(157,180,255,.08),0 14px 44px rgba(0,0,0,.5),0 0 46px rgba(157,180,255,.22);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transform-origin:90% 100%}' +
    '.rrs-puff{position:absolute;box-sizing:border-box;border-radius:50%;background:rgba(40,48,104,.9);border:1.5px solid rgba(246,231,184,.6);box-shadow:0 0 14px rgba(157,180,255,.35)}' +
    '.rrs-who{margin:0 0 .4em;font-family:"Averia Serif Libre",Georgia,serif;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#F6E7B8}' +
    '.rrs-say span{transition:none}' +
    '.rrs-fly{position:absolute;pointer-events:none;filter:drop-shadow(0 0 6px rgba(246,231,184,.9)) drop-shadow(0 0 18px rgba(200,215,255,.6))}' +
    '.rrs-fly svg{width:100%;height:auto;display:block;overflow:visible}' +
    '.rrs-corner{position:absolute}' +
    '.rrs-shade{position:absolute;pointer-events:none;overflow:visible}' +
    '.rrs-veil{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,#1F3A66 0%,#0E2849 45%,#060A1C 100%);opacity:0;pointer-events:none}' +
    '.rrs-stage{position:absolute;pointer-events:none}' +
    '.rrs-stage img{position:absolute;display:block}' +
    '.rrs-piece{will-change:transform,opacity}' +
    '.rrs-fin{position:absolute;left:0;right:0;text-align:center;opacity:0}' +
    '.rrs-fin .rrs-gos{justify-content:center}' +
    '.rrs-fin .rrs-url{color:#F6E7B8;margin:0}' +
    '.rrs-fin .rrs-irb{margin:8px 0 0;color:#DCE3F5;letter-spacing:.14em;text-transform:uppercase}' +
    '.rrs-say{margin:0;font-size:19px;line-height:1.45;letter-spacing:.005em}' +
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
    '.rrs-film .rrs-piece{will-change:auto}' +
    '.rrs-film .rrs-bar,.rrs-film .rrs-close{display:none}.rrs-film,.rrs-film .rrs-card{transition:none}';

  // ---- The moment itself ----
  function Moment(opts) {
    var self = this;
    this.film = !!opts.film;
    this.still = !this.film && reduceMotion();
    this.page = !!opts.page;
    this.turn = opts.turn;
    this.beats = beatsFor(this.turn, this.film, this.film && !!opts.short);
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
      '<svg class="rrs-shade" viewBox="0 0 100 100" aria-hidden="true"><defs><filter id="rrsSoft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/></filter><clipPath id="rrsDisc"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#rrsDisc)"><path fill="rgba(6,9,26,.86)" filter="url(#rrsSoft)"/></g></svg>' +
      '<img class="rrs-raven" src="' + RAVEN_IMG + '" alt="">' +
      '<div class="rrs-fly">' + RV_FLY + '</div>' +
      '<img class="rrs-corner" src="' + BADGE_IMG + '" alt="Institute of Relational Being">' +
      '<div class="rrs-when" aria-hidden="true" style="opacity:0"></div>' +
      '<div class="rrs-puffs"><span class="rrs-puff"></span><span class="rrs-puff"></span><span class="rrs-puff"></span></div>' +
      '<div class="rrs-card" aria-label="Raven says"><p class="rrs-say" aria-live="polite"></p></div>' +
      '<div class="rrs-veil" aria-hidden="true"></div>' +
      '<div class="rrs-stage" aria-hidden="true"></div>' +
      '<div class="rrs-fin"></div>' +
      '<button type="button" class="rrs-btn rrs-close">' + (this.page ? '← Into the River' : 'Close · into the River') + '</button>' +
      '<div class="rrs-bar"><button type="button" class="rrs-btn rrs-back">‹ Back</button><span class="rrs-dots"></span><button type="button" class="rrs-btn rrs-play"></button><button type="button" class="rrs-btn rrs-next">Next ›</button></div>';
    document.body.appendChild(el);
    this.canvas = el.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.moon = el.querySelector('.rrs-moon');
    this.raven = el.querySelector('.rrs-raven');
    this.card = el.querySelector('.rrs-card');
    this.sayEl = el.querySelector('.rrs-say');
    this.whenEl = el.querySelector('.rrs-when');
    this.fly = el.querySelector('.rrs-fly');
    this.farWing = el.querySelector('.rrs-far');
    this.nearWing = el.querySelector('.rrs-near');
    this.corner = el.querySelector('.rrs-corner');
    this.shade = el.querySelector('.rrs-shade');
    this.shade.querySelector('path').setAttribute('d', shadePath(this.turn.lit == null ? 1 : this.turn.lit, this.turn.wax || 1));
    this.puffs = [].slice.call(el.querySelectorAll('.rrs-puff'));
    this.veil = el.querySelector('.rrs-veil');
    this.stage = el.querySelector('.rrs-stage');
    this.fin = el.querySelector('.rrs-fin');
    this.pieces = PIECES.map(function (d) {
      var im = document.createElement('img');
      im.className = 'rrs-piece'; im.src = '/assets/' + d[0] + '.png'; im.alt = '';
      im.style.left = d[1] + '%'; im.style.top = d[2] + '%'; im.style.width = d[3] + '%';
      im.style.transformOrigin = d[5] === 'sway' ? '50% 100%' : '50% 50%';
      self.stage.appendChild(im);
      return im;
    });
    this.disc = document.createElement('img'); this.disc.src = DISC_IMG; this.disc.alt = '';
    this.whole = document.createElement('img'); this.whole.src = BADGE_IMG; this.whole.alt = '';
    [this.disc, this.whole].forEach(function (im) { im.style.cssText = 'left:0;top:0;width:100%;height:100%;opacity:0'; self.stage.appendChild(im); });
    this.fin.innerHTML = this.film
      ? '<p class="rrs-url">relationalriver.org/becoming-quest</p><p class="rrs-irb">Institute of Relational Being</p>'
      : '<div class="rrs-gos"><a class="rrs-go" href="/becoming-quest">Join the Becoming Quest</a><a class="rrs-go soft" href="/flow">Wander the River</a>' +
        (this.turn.key === FILM_TURN ? '<a class="rrs-go soft" href="/solstice-film">Watch the film, with Raven’s voice</a>' : '') + '</div>';
    this.fin.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { document.documentElement.style.overflow = self.prevOverflow || ''; }); });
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
    try { document.fonts.ready.then(function () { self.layout(); self.beatShown = -1; self.draw(); }); } catch (e) {}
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

  // Where everything sits, for wide screens, squares and phones. Moon rests low on the right with Raven on top;
  // Raven's words float above Raven in a thought bubble; the IRB badge sits in the top right corner.
  Moment.prototype.layout = function () {
    var W = this.el.clientWidth || window.innerWidth, H = this.el.clientHeight || window.innerHeight;
    var dpr = this.film ? 1 : Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.W = W; this.H = H;
    var wide = W / H > 1.25, m = Math.min(W, H), narrow = W <= 620;
    var squareish = !wide && W / H >= 0.9;
    var L = this.L = { wide: wide, side: wide || squareish, m: m };
    var fs = this.film ? (wide ? H * 0.034 : m * 0.034) : clamp(m * 0.032, 16, 22);
    L.fs = fs;
    var below = this.film ? (wide ? H * 0.07 : H * 0.04) : (narrow ? 118 : 76); // room for the controls
    var d = wide ? m * 0.2 : m * 0.17;
    L.moon = { x: W - d - (wide ? W * 0.05 : m * 0.05), y: H - d - below, d: d };
    // Perched Raven: feet (57% across, 87% down in the drawing) on Moon's crown, turned to face Earth
    var rw = d * 0.72, rh = rw * 347 / 323;
    L.raven = { w: rw, h: rh, left: L.moon.x + d * 0.5 - rw * 0.43, top: L.moon.y + d * 0.04 - rh * 0.87 };
    L.feet = { x: L.moon.x + d * 0.5, y: L.moon.y + d * 0.04 };
    L.head = { x: L.raven.left + rw * 0.3, y: L.raven.top + rh * 0.12 };
    var gap = fs * 2.6; // room for the trailing puffs
    if (wide) {
      L.card = { right: W * 0.035, width: W * 0.38, bottom: H - L.raven.top + gap };
      L.earth = { x: W * 0.35, y: H * 0.5, r: H * 0.35 };
      L.when = { x: W * 0.04, y: H * 0.06, size: Math.max(22, H * 0.045) };
    } else if (squareish) {
      // Side by side, as on wide screens: Earth on the left, Raven's words above Raven on the right
      L.card = { right: m * 0.035, width: W * 0.44, bottom: H - L.raven.top + gap };
      L.earth = { x: W * 0.265, y: H * 0.48, r: m * 0.24 };
      L.when = { x: m * 0.04, y: m * 0.04, size: Math.max(20, m * 0.042) };
    } else {
      // Tall: Raven's words float up and to the left of Raven, with Earth above
      var cr = W - L.raven.left + fs * 0.3;
      L.card = { right: cr, width: W - cr - m * 0.04, bottom: H - L.head.y + fs * 2.2 };
      var cardTop = L.head.y - fs * 2.2 - this.tallestThought(W - cr - m * 0.04, fs) - fs * 0.6;
      // room above Earth for the lean's axis line and its 23.4° label, so nothing is cut off at the top
      var topM = this.film ? m * 0.09 : 70;
      var r = Math.min(W * 0.38, (cardTop - topM) / 2.55);
      L.earth = { x: Math.min(W * 0.45, W - r * 1.2), y: Math.max(topM + r * 1.42, topM + (cardTop - topM) / 2), r: r };
      L.when = { x: m * 0.05, y: this.film ? m * 0.05 : 66, size: Math.max(20, m * 0.045) };
      gap = 0;
    }
    var bd = wide ? m * 0.065 : m * 0.075;
    L.corner = { x: W - bd - m * 0.03, y: m * 0.03, d: bd };
    this.corner.style.cssText = 'left:' + L.corner.x + 'px;top:' + L.corner.y + 'px;width:' + bd + 'px;height:' + bd + 'px';
    this.moon.style.cssText = 'left:' + L.moon.x + 'px;top:' + L.moon.y + 'px;width:' + d + 'px;height:' + d + 'px';
    this.shade.style.cssText = 'left:' + L.moon.x + 'px;top:' + L.moon.y + 'px;width:' + d + 'px;height:' + d + 'px';
    this.fly.style.width = rw + 'px';
    var c = L.card, cs = this.card.style;
    cs.right = c.right + 'px'; cs.width = c.width + 'px'; cs.bottom = c.bottom + 'px'; cs.left = 'auto'; cs.top = 'auto';
    this.sayEl.style.fontSize = fs + 'px';
    cs.padding = (fs * 0.85) + 'px ' + (fs * 1.1) + 'px ' + (fs * 0.95) + 'px';
    var rad = fs * 1.1;
    cs.borderRadius = rad + 'px ' + rad + 'px ' + (fs * 0.35) + 'px ' + rad + 'px'; // the corner nearest Raven tucks in
    // Three small puffs trail from the bubble down to Raven's head
    var p0 = L.side ? { x: W - c.right - c.width * 0.22, y: H - c.bottom + fs * 0.4 } : { x: W - c.right - fs * 1.2, y: H - c.bottom + fs * 0.2 };
    var p1 = L.side ? { x: L.head.x - fs * 0.2, y: L.head.y - fs * 0.5 } : { x: L.head.x - fs * 0.5, y: L.head.y - fs * 0.6 };
    var sizes = [fs * 1.0, fs * 0.7, fs * 0.45];
    this.puffs.forEach(function (pf, k) {
      var u = (k + 0.6) / 3.4, x = p0.x + (p1.x - p0.x) * u, y = p0.y + (p1.y - p0.y) * u, z = sizes[k];
      pf.style.cssText = 'left:' + (x - z / 2) + 'px;top:' + (y - z / 2) + 'px;width:' + z + 'px;height:' + z + 'px';
    });
    this.whenEl.style.cssText = 'left:' + L.when.x + 'px;top:' + L.when.y + 'px;font-size:' + L.when.size + 'px;max-width:' + (wide ? W * 0.5 : W * 0.6) + 'px;opacity:' + (this.whenEl.style.opacity || 0);
    // The gathering at the end
    var sd = wide ? H * 0.56 : Math.min(W * 0.78, H * 0.5);
    L.stage = { x: (W - sd) / 2, y: wide ? H * 0.08 : H * 0.12, d: sd };
    this.stage.style.cssText = 'left:' + L.stage.x + 'px;top:' + L.stage.y + 'px;width:' + sd + 'px;height:' + sd + 'px';
    this.fin.style.top = (L.stage.y + sd + fs * 1.2) + 'px';
    var u1 = this.fin.querySelector('.rrs-url'), u2 = this.fin.querySelector('.rrs-irb');
    if (u1) u1.style.fontSize = (fs * 1.15) + 'px';
    if (u2) u2.style.fontSize = (fs * 0.62) + 'px';
  };

  // How tall the bubble grows for the longest of Raven's thoughts at this width
  Moment.prototype.tallestThought = function (width, fs) {
    var cs = this.card.style, keep = this.sayEl.innerHTML, h = 0;
    cs.width = width + 'px'; cs.padding = (fs * 0.85) + 'px ' + (fs * 1.1) + 'px ' + (fs * 0.95) + 'px';
    this.sayEl.style.fontSize = fs + 'px';
    for (var i = 0; i < this.beats.length; i++) {
      if (!this.beats[i].say) continue;
      this.sayEl.textContent = this.beats[i].say;
      h = Math.max(h, this.card.offsetHeight);
    }
    this.sayEl.innerHTML = keep;
    return h || fs * 8;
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
    var shot = this.earthShot(spin, view, E.r, t);
    if (shot) {
      // Earth as seen from space: NASA's Blue Marble, with clouds, lit by Sun from the left
      ctx.drawImage(shot, E.x - E.r, E.y - E.r, E.r * 2, E.r * 2);
    } else {
      var sea = ctx.createRadialGradient(E.x - E.r * 0.4, E.y - E.r * 0.3, E.r * 0.1, E.x, E.y, E.r);
      sea.addColorStop(0, '#3C7FC0'); sea.addColorStop(1, '#173E78');
      ctx.fillStyle = sea; ctx.fillRect(E.x - E.r, E.y - E.r, E.r * 2, E.r * 2);
      if (path) { ctx.beginPath(); path(G.land); ctx.fillStyle = '#6E9A5B'; ctx.fill(); }
      var night = ctx.createLinearGradient(E.x - E.r * 0.06, 0, E.x + E.r * 0.14, 0);
      night.addColorStop(0, 'rgba(4,8,26,0)'); night.addColorStop(1, 'rgba(4,8,26,.8)');
      ctx.fillStyle = night; ctx.fillRect(E.x - E.r, E.y - E.r, E.r * 2, E.r * 2);
    }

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

    // People gathering at the turning: fires and candles on land, in the half of the world having its long night
    var fA = during('fires', 0);
    if (fA > 0 && path && anti && G.geoContains) {
      if (!this.fires) {
        var r2 = seeded(7), list = [], tries = 0;
        while (list.length < 90 && tries < 4000) {
          tries++;
          var lat = (12 + r2() * 56) * (dec ? 1 : -1), lon = r2() * 360 - 180;
          if (G.geoContains(G.land, [lon, lat])) list.push([lon, lat, r2()]);
        }
        // and gatherings for the long day, in the other half of the world (southern Africa always among them)
        var more = 0; tries = 0;
        while (more < 40 && tries < 3000) {
          tries++;
          var lat2 = (8 + r2() * 40) * (dec ? -1 : 1), lon2 = r2() * 360 - 180;
          if (G.geoContains(G.land, [lon2, lat2])) { list.push([lon2, lat2, r2()]); more++; }
        }
        more = 0; tries = 0;
        while (more < 14 && tries < 2000) {
          tries++;
          var lat3 = -8 - r2() * 26, lon3 = 13 + r2() * 26;
          if (G.geoContains(G.land, [lon3, lat3])) { list.push([lon3, lat3, r2()]); more++; }
        }
        // and where people live across the north of Africa, each place with a light or two
        if (dec) PEOPLED.forEach(function (pl) {
          list.push([pl[0], pl[1], r2()]);
          if (r2() < 0.6) list.push([pl[0] + (r2() - 0.5) * 1.4, pl[1] + (r2() - 0.5) * 1.0, r2()]);
        });
        this.fires = list;
      }
      var centre = P.invert([E.x, E.y]);
      for (var f = 0; f < this.fires.length; f++) {
        var fp = this.fires[f];
        if (G.geoDistance(fp, centre) > 1.45) continue; // round the back of Earth
        if (G.geoDistance(fp, anti) > 1.48) continue; // still in daylight
        var xy = P(fp);
        if (!xy) continue;
        var appear2 = clamp((since('fires') - 0.6 - fp[2] * 3) / 0.8, 0, 1);
        var fl = this.still ? 1 : 0.65 + 0.35 * Math.sin(t * (2.4 + fp[2] * 2) + f);
        var fr = E.r * (0.008 + fp[2] * 0.007);
        ctx.globalAlpha = fA * appear2 * fl;
        var fg = ctx.createRadialGradient(xy[0], xy[1], 0, xy[0], xy[1], fr * 2.4);
        fg.addColorStop(0, 'rgba(255,244,210,1)'); fg.addColorStop(0.25, 'rgba(255,200,110,.95)'); fg.addColorStop(1, 'rgba(255,160,70,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(xy[0], xy[1], fr * 2.4, 0, 6.283); ctx.fill();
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
      // the axis and the upright reference show beyond Earth's edge, never drawn across Earth's face
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(E.x + E.r * 1.01, E.y); ctx.arc(E.x, E.y, E.r * 1.01, 0, 6.283); ctx.clip('evenodd');
      ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(220,227,245,.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(E.x, E.y - ext); ctx.lineTo(E.x, E.y + ext); ctx.stroke();
      ctx.setLineDash([]); ctx.strokeStyle = '#F6E7B8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(E.x - Math.sin(lean) * ext, E.y + Math.cos(lean) * ext); ctx.lineTo(E.x + Math.sin(lean) * ext, E.y - Math.cos(lean) * ext); ctx.stroke();
      ctx.beginPath(); ctx.arc(E.x, E.y, ext * 0.92, -Math.PI / 2, -Math.PI / 2 + lean, lean < 0); ctx.stroke();
      ctx.fillStyle = '#F6E7B8';
      ctx.textAlign = 'left';
      ctx.fillText('23.4°', E.x + (lean > 0 ? 1 : -1) * ext * 0.24 - (lean > 0 ? 0 : fsz * 2.6), E.y - ext * 1.0);
      ctx.fillStyle = 'rgba(255,236,190,.9)';
      // where Earth leaves no room at the side (tall phone screens), the label sits just below Earth, to the left
      var sunW = ctx.measureText('← Sunlight').width;
      if (E.x - E.r * 1.06 > sunW + 24) ctx.fillText('← Sunlight', Math.max(12, E.x - E.r * 1.95), E.y);
      else ctx.fillText('← Sunlight', 12, E.y + E.r * 1.1);
      ctx.restore();
    }
    // Labels for the two halves
    // On tall screens labels sit at the left, on a soft dark backing so they read over Earth
    function label(text, x, y, color, alpha, align) {
      if (alpha <= 0) return;
      ctx.globalAlpha = alpha;
      {
        var tw = ctx.measureText(text).width, pad = fsz * 0.45;
        ctx.fillStyle = 'rgba(6,10,28,.72)';
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - pad, y - fsz * 0.85, tw + pad * 2, fsz * 1.7, fsz * 0.6) : ctx.rect(x - pad, y - fsz * 0.85, tw + pad * 2, fsz * 1.7); ctx.fill();
      }
      ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.fillText(text, x, y); ctx.globalAlpha = 1;
    }
    // on tall screens, a label sits centred just above Earth (north) or just below (south), clear of Earth's face
    function tallLabel(text, north, color, alpha) {
      if (L.wide) return false; // wide screens keep their labels beside Earth; square and tall ones go above and below
      var tw = ctx.measureText(text).width;
      if (north && axA > 0.05) label(text, fsz, L.side ? E.y - E.r * 1.16 - fsz * 0.4 : E.y - E.r * 0.95, color, alpha, 'left'); // clear of the 23.4° label above Earth
      else label(text, clamp(E.x - tw / 2, fsz, W - tw - fsz), north ? E.y - E.r * 1.16 - fsz * 0.4 : E.y + E.r * 1.16 + fsz * 0.4, color, alpha, 'left');
      return true;
    }
    var labelX = L.wide ? E.x + E.r * 1.18 : Math.min(W, H) * 0.05 + fsz * 0.45;
    var la = 'left';
    if (!tallLabel(dec ? 'North: longest night' : 'North: longest day', true, dec ? '#C9D6FF' : '#F6D27A', nA)) label(dec ? 'North: longest night' : 'North: longest day', labelX, E.y - E.r * 1.08, dec ? '#C9D6FF' : '#F6D27A', nA, la);
    if (!tallLabel(dec ? 'South: longest day' : 'South: longest night', false, dec ? '#F6D27A' : '#C9D6FF', sA)) label(dec ? 'South: longest day' : 'South: longest night', labelX, E.y + E.r * 0.95, dec ? '#F6D27A' : '#C9D6FF', sA, la);

    if (!tallLabel('Fires, candles and gatherings at the turning', dec, '#F6C86A', during('fires', 0)))
      label(L.side && !L.wide ? 'Gatherings at the turning' : 'Fires, candles and gatherings at the turning', Math.min(W, H) * 0.04 + fsz * 0.45, dec ? E.y - E.r * 1.04 : E.y + E.r * 1.04, '#F6C86A', during('fires', 0), la);

    // Sun standing still: sunrise along the horizon, slowing, pausing, turning back
    var pA = during('pause', 0);
    if (pA > 0) {
      ctx.save(); ctx.globalAlpha = pA;
      var bw = L.wide ? W * 0.24 : L.side ? W * 0.38 : W * 0.5, bx = L.side ? W * 0.04 : Math.min(W, H) * 0.05;
      var by = L.wide ? H * 0.89 : L.side ? H * 0.88 : L.when.y + fsz * 1.6;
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
      // the tern's long way from pole to pole, round Earth's sunlit edge and never across Earth's face
      var R2 = Math.max(E.r * 1.06, Math.min(E.r * 1.35, E.x - fsz * 1.5));
      var dir = dec ? 1 : -1; // December: terns are in the far south; June: in the far north
      ctx.setLineDash([3, 9]); ctx.strokeStyle = 'rgba(251,247,239,.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(E.x, E.y, R2, -Math.PI * 0.55, Math.PI * 0.55, true); ctx.stroke(); ctx.setLineDash([]);
      var u2 = clamp(ls / 7, 0, 1); u2 = ease(u2); if (dir < 0) u2 = 1 - u2;
      var at = function (u) { var g = -Math.PI * 0.55 - u * Math.PI * 0.9; return { x: E.x + Math.cos(g) * R2, y: E.y + Math.sin(g) * R2 }; };
      var bp = at(u2), bxp = bp.x, byp = bp.y;
      var flap = this.still ? 0.5 : Math.sin(t * 7) * 0.5 + 0.5, bs = Math.max(28, E.r * 0.2);
      // heading along the path
      var np = at(clamp(u2 + (dir > 0 ? 0.01 : -0.01), 0, 1)), hx = np.x - bxp, hy = np.y - byp;
      drawTern(ctx, bxp, byp, bs, flap, Math.atan2(hy, hx));
      ctx.fillStyle = '#FBF7EF'; ctx.textAlign = 'right';
      ctx.textAlign = 'center'; ctx.fillText('Arctic tern', bxp, byp - bs * 0.95);
      if (!tallLabel(dec ? 'Seeds resting under snow' : 'Midnight sun, young terns', true, '#C9D6FF', 1)) label(dec ? 'Seeds resting under snow' : 'Midnight sun, young terns', labelX, E.y - E.r * 1.08, '#C9D6FF', 1, la);
      if (!tallLabel(dec ? 'Long light, the sea in bloom' : 'Seeds resting under frost', false, '#F6D27A', 1)) label(dec ? 'Long light, the sea in bloom' : 'Seeds resting under frost', labelX, E.y + E.r * 0.8, '#F6D27A', 1, la);
      ctx.restore();
    }

    // The Relational River: a ribbon of light flowing down from Earth
    if (riverIn > 0) {
      ctx.save();
      // the River flows all the way down and off the screen, faintly behind Raven's words
      var top = E.y + E.r * 0.98, bottom = H + 20, labelSpan = L.side ? bottom - top : Math.max(40, (this.card.offsetTop || H) - 16 - top);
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
      // Tributaries flow in from both sides, as on RR: practices, circles and projects joining the one River
      var span = Math.max(1, bottom - top);
      var mainX = function (yy) { return E.x + Math.sin(yy / (H * 0.09) + 0.35 - (self3.still ? 0 : t * 0.8)) * E.r * 0.3 * (yy / span + 0.15); };
      var self3 = this;
      var TRIBS = [[-1, 0.26, 0.0], [1, 0.42, 1.3], [-1, 0.6, 2.1], [1, 0.76, 0.7], [-1, 0.9, 1.7]];
      for (var tr = 0; tr < TRIBS.length; tr++) {
        var side = TRIBS[tr][0], jy = TRIBS[tr][1] * span;
        if (jy > span - 10) continue;
        var g = clamp((len - jy) / Math.max(1, Math.min(H * 0.12, (span - jy) * 0.8)), 0, 1);
        if (g <= 0) continue;
        var J = { x: mainX(jy), y: top + jy };
        var reach = Math.min(L.side ? W * 0.3 : W * 0.42, side < 0 ? J.x - 4 : W - J.x - 4);
        var S = { x: J.x + side * reach, y: J.y - reach * 0.38 };
        var C = { x: J.x + side * reach * 0.45, y: J.y - reach * 0.08 };
        var ph0 = TRIBS[tr][2], drift = this.still ? 0 : t * 0.5;
        var bez = (function (S, C, J, reach, ph0, drift) {
          return function (u) {
            var x = (1 - u) * (1 - u) * S.x + 2 * (1 - u) * u * C.x + u * u * J.x, y = (1 - u) * (1 - u) * S.y + 2 * (1 - u) * u * C.y + u * u * J.y;
            // meander across the line of flow, calming as the stream meets the River
            var dx = 2 * (1 - u) * (C.x - S.x) + 2 * u * (J.x - C.x), dy = 2 * (1 - u) * (C.y - S.y) + 2 * u * (J.y - C.y), dl = Math.sqrt(dx * dx + dy * dy) || 1;
            var wob = Math.sin(u * Math.PI * 3.2 + ph0 - drift) * reach * 0.07 * (1 - u * 0.85);
            return { x: x - dy / dl * wob, y: y + dx / dl * wob };
          };
        })(S, C, J, reach, ph0, drift);
        var pts = [];
        for (var k2 = 0; k2 <= 48; k2++) pts.push(bez(k2 / 48 * g));
        for (var w2 = 0; w2 < 3; w2++) {
          ctx.strokeStyle = ['rgba(150,200,255,.28)', 'rgba(207,225,228,.72)', 'rgba(246,231,184,.55)'][w2];
          ctx.shadowColor = 'rgba(150,200,255,.7)'; ctx.shadowBlur = w2 === 0 ? 18 : 6;
          ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
          for (var k3 = 0; k3 < pts.length - 1; k3 += 8) {
            var grow = 0.35 + 0.65 * ((k3 + 4) / 48); // thin at the source, fuller where they join
            ctx.lineWidth = [12, 4, 1.6][w2] * Math.max(1, E.r / 220) * grow;
            ctx.beginPath(); ctx.moveTo(pts[k3].x, pts[k3].y);
            for (var k4 = k3 + 1; k4 <= Math.min(k3 + 8, pts.length - 1); k4++) ctx.lineTo(pts[k4].x, pts[k4].y);
            ctx.stroke();
          }
          ctx.lineCap = 'round';
        }
        // sparks flowing in along the tributary
        ctx.shadowBlur = 10;
        for (var sp2 = 0; sp2 < 4; sp2++) {
          var uu = ((sp2 / 4 + (this.still ? 0 : t * 0.09) + tr * 0.17) % 1) * g;
          var pp = bez(uu);
          ctx.fillStyle = 'rgba(251,247,239,.85)';
          ctx.beginPath(); ctx.arc(pp.x, pp.y, Math.max(1.5, E.r / 120), 0, 6.283); ctx.fill();
        }
        ctx.shadowBlur = 0;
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
      ctx.fillStyle = '#F6E7B8'; ctx.textAlign = L.side ? 'left' : 'right';
      ctx.font = '700 ' + (fsz * 1.25) + 'px "Averia Serif Libre", Georgia, serif';
      ctx.fillText('The Relational River', L.side ? E.x + E.r * 0.35 : W - Math.min(W, H) * 0.05, top + Math.min(len, labelSpan) * 0.5);
      ctx.restore();
    }

    // Cosmic transitions: Earth's path round Sun, faintly drawn
    var cA = during('cosmos', 0);
    if (cA > 0) {
      ctx.save(); ctx.globalAlpha = cA * 0.8;
      var sx = -W * 0.12, R0 = E.x - sx;
      ctx.setLineDash([2, 10]); ctx.strokeStyle = '#F6E7B8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(sx, E.y, R0, R0 * 0.42, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.setLineDash([]);
      // the four turnings of the year, as small lights along the path
      [-0.5, 0, 0.5].forEach(function (q, k) {
        var ang = q * Math.PI * 0.62, px = sx + R0 * Math.cos(ang), py = E.y + R0 * 0.42 * Math.sin(ang);
        if (k === 1) return;
        ctx.fillStyle = '#F6E7B8'; ctx.beginPath(); ctx.arc(px, py, fsz * 0.3, 0, 6.283); ctx.fill();
      });
      ctx.restore();
    }
    // Becoming anew: small lights rising from Earth out into the cosmos
    var aA = during('anew', 0);
    if (aA > 0) {
      var r3 = seeded(41), as = since('anew');
      for (var q2 = 0; q2 < 70; q2++) {
        var ang2 = r3() * 6.283, spd = 0.06 + r3() * 0.12, ph = r3();
        var dist = E.r * (1.02 + ((ph + as * spd) % 1) * 1.6);
        var fade = 1 - ((ph + as * spd) % 1);
        ctx.globalAlpha = aA * fade * 0.9;
        ctx.fillStyle = q2 % 3 ? '#FBF7EF' : '#F6E7B8';
        ctx.shadowColor = 'rgba(246,231,184,.9)'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(E.x + Math.cos(ang2) * dist, E.y + Math.sin(ang2) * dist, (1.5 + r3() * 2.5) * Math.max(1, E.r / 250), 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    }

    // ---- Moon, and Raven flying up from Earth to land on Moon ----
    this.moon.style.opacity = String(intro);
    this.shade.style.opacity = String(intro);
    var T0 = 1.2, T1 = 6.0, flying = !this.still && t < T1;
    var rv = L.raven;
    if (flying) {
      // Out from Earth's edge, up and round past Moon, then gliding in from Moon's right side onto Moon's crown
      var dx = L.feet.x - E.x, dy = L.feet.y - E.y, dl = Math.sqrt(dx * dx + dy * dy) || 1;
      var q0 = { x: E.x + dx / dl * E.r * 0.92, y: E.y + dy / dl * E.r * 0.92 };
      var q3 = { x: L.feet.x, y: L.feet.y - rv.h * 0.22 };
      var c1 = { x: q0.x + (L.moon.x + L.moon.d * 1.6 - q0.x) * 0.55, y: Math.min(q0.y, q3.y) - H * 0.32 };
      var c2 = { x: L.moon.x + L.moon.d * 2.0, y: q3.y - H * 0.07 };
      var u3 = ease(clamp((t - T0) / (T1 - T0), 0, 1)), v3 = 1 - u3;
      var fx = v3 * v3 * v3 * q0.x + 3 * v3 * v3 * u3 * c1.x + 3 * v3 * u3 * u3 * c2.x + u3 * u3 * u3 * q3.x;
      var fy = v3 * v3 * v3 * q0.y + 3 * v3 * v3 * u3 * c1.y + 3 * v3 * u3 * u3 * c2.y + u3 * u3 * u3 * q3.y;
      var tx2 = 3 * v3 * v3 * (c1.x - q0.x) + 6 * v3 * u3 * (c2.x - c1.x) + 3 * u3 * u3 * (q3.x - c2.x);
      var ty2 = 3 * v3 * v3 * (c1.y - q0.y) + 6 * v3 * u3 * (c2.y - c1.y) + 3 * u3 * u3 * (q3.y - c2.y);
      var sp = Math.sqrt(tx2 * tx2 + ty2 * ty2) || 1;
      // Raven turns in the air to face the way they're flying: right on the way out, left (toward Earth) coming in
      var face = clamp(tx2 / (sp * 0.3), -1, 1);
      if (u3 > 0.98) face = -1;
      if (Math.abs(face) < 0.06) face = face < 0 ? -0.06 : 0.06;
      var tilt = clamp(Math.atan2(ty2, Math.abs(tx2)) * 180 / Math.PI, -32, 32) * (1 - ease((t - T1 + 0.6) / 0.6));
      var size = 0.6 + 0.4 * ease(clamp((t - T0) / (T1 - T0) * 1.3, 0, 1));
      var beat = Math.sin((t - T0) * Math.PI * 2 * 2.2), glide = ease((t - T1 + 0.8) / 0.6);
      var fold = 1 - 0.72 * (0.5 + 0.5 * beat) * (1 - glide);
      var sc = rv.w / 323;
      this.farWing.setAttribute('transform', 'translate(191 232) scale(1 ' + (fold * 0.98).toFixed(3) + ') translate(-191 -232)');
      this.nearWing.setAttribute('transform', 'translate(191 232) scale(1 ' + fold.toFixed(3) + ') translate(-191 -232)');
      this.fly.style.left = (fx - 191 * sc) + 'px';
      this.fly.style.top = (fy - 232 * sc) + 'px';
      this.fly.style.transformOrigin = (191 * sc) + 'px ' + (232 * sc) + 'px';
      this.fly.style.transform = 'scaleX(' + face.toFixed(3) + ') rotate(' + tilt.toFixed(2) + 'deg) scale(' + size.toFixed(3) + ')';
      this.fly.style.opacity = String(ease((t - T0) / 0.5));
    } else {
      this.fly.style.opacity = '0';
    }
    // Perched: Raven lands already facing Earth (and Sun), and sways a little
    var facing = -1;
    var sway = this.still || t < T1 + 0.4 ? 0 : Math.sin((t - T1) * 1.3) * 2.5;
    var perchA = this.still ? 1 : (t >= T1 ? 1 : 0);
    this.raven.style.cssText = 'left:' + rv.left + 'px;top:' + rv.top + 'px;width:' + rv.w + 'px;opacity:' + perchA + ';transform:scaleX(' + facing + ') rotate(' + sway.toFixed(2) + 'deg)';
    // (the perched drawing faces right; scaleX(-1) turns Raven to the left, toward Earth and Sun)

    // The IRB badge in the corner
    var badgeU = since('badge') >= 0 ? ease(since('badge') / 1.5) : 0;
    this.corner.style.opacity = String(0.42 * intro * (1 - badgeU));

    // The moment of turning, in time
    var tA = during('time', L.side ? 9 : 0);
    var wb = this.beats[4];
    if (this.whenEl.dataset.k !== '1' && wb.when) { this.whenEl.innerHTML = wb.when.big + '<small>' + wb.when.small + '</small>'; this.whenEl.dataset.k = '1'; }
    this.whenEl.style.opacity = String(tA);

    // Raven's words, in a thought bubble above Raven
    var cardA;
    if (!b.say) cardA = 0;
    else if (i === 0 && !this.still) cardA = Math.min(ease((local - 6.3) / 0.7), this.film ? 1 - ease((local - b.d + 0.6) / 0.6) : 1);
    else cardA = this.film ? Math.min(ease((local - 0.2) / 0.7), 1 - ease((local - b.d + 0.6) / 0.6)) : ease(local / 0.4);
    if (!this.film && i === this.beats.length - 2) cardA = Math.min(cardA, 1);
    var pop = 0.94 + 0.06 * cardA;
    this.card.style.opacity = String(cardA);
    if (b.say && this.words) {
      var w0 = i === 0 && !this.still ? 6.3 : 0.3;
      var rate = this.words.length / Math.max(2, b.d - w0 - 3); // an easy read-aloud pace, then a breath on the whole thought
      var shownW = this.still ? 1e9 : (local - w0) * rate;
      for (var wi = 0; wi < this.words.length; wi++) this.words[wi].style.opacity = String(clamp(shownW - wi, 0.08, 1));
    }
    this.card.style.transform = 'scale(' + pop.toFixed(3) + ')';
    var self2 = this;
    this.puffs.forEach(function (pf, k) { pf.style.opacity = String(clamp(cardA * 3 - (2 - k), 0, 1)); });
    if (this.beatShown !== i) {
      this.beatShown = i;
      if (b.say) {
        this.sayEl.innerHTML = b.say.split(' ').map(function (w) { return '<span>' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; }).join(' ');
        this.words = [].slice.call(this.sayEl.querySelectorAll('span'));
      }
      this.dots.forEach(function (dd, k) { if (k === i) dd.setAttribute('aria-current', 'step'); else dd.removeAttribute('aria-current'); });
    }

    // ---- The close: the scene fades, and the Beings of the IRB badge come together ----
    var bs0 = since('badge');
    this.veil.style.opacity = String(bs0 < 0 ? 0 : ease(bs0 / 2));
    if (bs0 < 0) {
      this.stage.style.opacity = '0'; this.fin.style.opacity = '0'; this.fin.style.pointerEvents = 'none';
    } else {
      this.stage.style.opacity = '1';
      var unit = L.m / 100, SV = L.stage.d / unit;
      var tb = this.still ? 20 : (bs0 - 1.0) / 0.55; // RR's arrival clock, a little quicker
      var dissolve = ease((tb - 14) / 4.5);
      for (var pi = 0; pi < PIECES.length; pi++) {
        var D = PIECES[pi], im = this.pieces[pi];
        var hx = (D[1] + D[3] / 2 - 50) / 100 * SV, hy = (D[2] + D[4] / 2 - 50) / 100 * SV;
        var pull = 1 - 0.2 * clamp((tb - 2) / 4, 0, 1);
        var sx0 = D[6] * pull - hx, sy0 = D[7] * pull - hy;
        var wx = 2.4 * Math.sin(0.35 * tb + pi), wy = 1.6 * Math.sin(0.28 * tb + pi * 2);
        var appear = 0.8 + pi * 0.2, op = clamp((tb - appear) / 1.4, 0, 1);
        var rr = Math.sin(pi * 12.9898 + 5 * 78.233) * 43758.5453; rr = rr - Math.floor(rr);
        var g0 = 5.6 + rr * 1.4, gp = easeCubic((tb - g0) / (13.6 - g0)), kk = 1 - gp;
        var mo = motion(D[5], tb * 0.675, pi), mk = Math.pow(kk, 1.3);
        var txx = (sx0 + wx + mo.dx * mk) * kk * unit, tyy = (sy0 + wy + mo.dy * mk) * kk * unit;
        var rot = D[8] * kk + mo.rot * mk;
        im.style.transform = 'translate(' + txx.toFixed(1) + 'px,' + tyy.toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg) scale(' + (1 + (mo.sx - 1) * mk).toFixed(3) + ',' + (1 + (mo.sy - 1) * mk).toFixed(3) + ') skewX(' + (mo.sk * mk).toFixed(2) + 'deg)';
        im.style.opacity = String((op * (1 + (mo.op - 1) * mk) * (1 - dissolve)).toFixed(3));
      }
      this.disc.style.opacity = String(dissolve);
      this.whole.style.opacity = String(dissolve);
      var finA = this.still ? 1 : ease((tb - 15.5) / 3);
      this.fin.style.opacity = String(finA);
      this.fin.style.pointerEvents = finA > 0.5 ? 'auto' : 'none';
    }
  };

  // The unlit part of Moon, as seen from the northern half of Earth: lit on the right while waxing.
  // (A 100 x 100 box; the terminator is half an ellipse.)
  function shadePath(lit, wax) {
    var r = 50, rx = Math.abs(1 - 2 * lit) * r;
    if (lit > 0.995) return '';
    // dark limb on the left while waxing, on the right while waning
    var limbSweep = wax > 0 ? 0 : 1, back;
    if (lit >= 0.5) back = wax > 0 ? 1 : 0; // gibbous: the dark part is a crescent
    else back = wax > 0 ? 0 : 1;            // crescent Moon: most of the disc is dark
    return 'M50 0 A' + r + ' ' + r + ' 0 0 ' + limbSweep + ' 50 100 A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + back + ' 50 0 Z';
  }

  // An Arctic tern in flight, seen from above: slender white body, black cap, red bill, long pointed
  // grey wings with dark tips, and the deeply forked tail. size is the half-wingspan; heading in radians.
  function drawTern(ctx, x, y, size, flap, heading) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(heading); // the bird faces +x
    var s = size, w = 0.55 + 0.45 * flap; // wings sweep from raised (seen shorter) to fully spread
    ctx.shadowColor = 'rgba(255,255,255,.35)'; ctx.shadowBlur = s * 0.25;
    // wings
    ctx.fillStyle = '#D9DEE6'; ctx.strokeStyle = 'rgba(40,46,60,.55)'; ctx.lineWidth = Math.max(1, s * 0.03);
    [1, -1].forEach(function (side) {
      ctx.beginPath();
      ctx.moveTo(s * 0.12, 0);
      ctx.quadraticCurveTo(s * 0.05, side * s * 0.55 * w, -s * 0.45, side * s * 1.0 * w);
      ctx.quadraticCurveTo(-s * 0.28, side * s * 0.5 * w, -s * 0.16, side * s * 0.06);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // dark trailing tips
      ctx.beginPath();
      ctx.moveTo(-s * 0.32, side * s * 0.78 * w); ctx.lineTo(-s * 0.45, side * s * 1.0 * w); ctx.lineTo(-s * 0.36, side * s * 0.66 * w);
      ctx.fillStyle = '#5B6372'; ctx.fill(); ctx.fillStyle = '#D9DEE6';
    });
    ctx.shadowBlur = 0;
    // forked tail streamers
    ctx.fillStyle = '#F4F6F8';
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.05); ctx.lineTo(-s * 0.78, -s * 0.2); ctx.lineTo(-s * 0.42, 0); ctx.lineTo(-s * 0.78, s * 0.2); ctx.lineTo(-s * 0.3, s * 0.05); ctx.closePath(); ctx.fill();
    // body
    ctx.beginPath(); ctx.ellipse(-s * 0.05, 0, s * 0.32, s * 0.075, 0, 0, 6.283); ctx.fillStyle = '#FBFCFD'; ctx.fill();
    // black cap
    ctx.beginPath(); ctx.ellipse(s * 0.24, 0, s * 0.09, s * 0.06, 0, 0, 6.283); ctx.fillStyle = '#16181D'; ctx.fill();
    // red bill
    ctx.beginPath(); ctx.moveTo(s * 0.31, -s * 0.022); ctx.lineTo(s * 0.46, 0); ctx.lineTo(s * 0.31, s * 0.022); ctx.closePath(); ctx.fillStyle = '#D8442F'; ctx.fill();
    ctx.restore();
  }

  // Places where many people live across North Africa, the Sahel and the Horn (approximate [lon, lat]),
  // so lights gather where people do, not by chance alone.
  var PEOPLED = [
    [31.2, 30.0], [29.9, 31.2], [31.4, 31.0], [32.3, 31.3], [31.0, 29.1], [30.8, 28.1], [31.2, 27.2], [32.6, 25.7], [32.9, 24.1], [30.5, 25.4], [25.5, 29.2],
    [32.5, 15.6], [33.0, 13.2], [30.2, 13.2], [37.2, 19.6], [36.4, 15.5], [38.9, 15.3], [38.7, 9.0], [39.5, 13.5], [43.1, 11.6], [44.1, 9.6], [45.0, 10.4], [42.6, 14.8],
    [-7.6, 33.6], [-6.8, 34.0], [-8.0, 31.6], [-5.0, 34.0], [-5.8, 35.8], [-9.6, 30.4], [-2.0, 34.7], [3.06, 36.75], [-0.64, 35.7], [6.6, 36.4], [5.4, 36.2], [7.8, 36.9],
    [10.2, 36.8], [10.8, 34.7], [10.6, 35.8], [13.2, 32.9], [15.1, 32.4], [20.1, 32.1], [3.7, 32.5], [5.5, 22.8], [14.4, 27.0], [-1.4, 28.0],
    [-15.98, 18.08], [-17.4, 14.7], [-16.2, 14.2], [-8.0, 12.6], [-5.5, 13.4], [-3.0, 16.8], [-0.05, 16.3], [2.1, 13.5], [8.0, 13.8], [7.99, 16.97], [-1.5, 12.4], [-4.3, 11.2],
    [8.5, 12.0], [7.4, 10.5], [13.2, 11.8], [15.0, 12.1], [19.0, 12.2], [7.5, 9.1], [-13.7, 9.5], [-11.9, 13.5], [-5.7, 9.5]
  ];

  // ---- Earth from space: NASA Blue Marble imagery, drawn onto the turning globe pixel by pixel ----
  var TEX = { ready: false, failed: false, day: null, clouds: null, night: null, w: 0, h: 0 };
  function loadTextures(film, done) {
    if (TEX.ready || TEX.failed) return done();
    var k = film ? '4k' : '2k', left = 3, imgs = {};
    function got() {
      if (--left) return;
      try {
        var c = document.createElement('canvas'); c.width = imgs.day.naturalWidth; c.height = imgs.day.naturalHeight;
        var x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(imgs.day, 0, 0); TEX.day = x.getImageData(0, 0, c.width, c.height).data;
        x.clearRect(0, 0, c.width, c.height); x.drawImage(imgs.clouds, 0, 0, c.width, c.height); TEX.clouds = x.getImageData(0, 0, c.width, c.height).data;
        x.clearRect(0, 0, c.width, c.height); x.drawImage(imgs.night, 0, 0, c.width, c.height); TEX.night = x.getImageData(0, 0, c.width, c.height).data;
        TEX.w = c.width; TEX.h = c.height; TEX.ready = true;
      } catch (e) { TEX.failed = true; }
      done();
    }
    ['day', 'clouds', 'night'].forEach(function (n) {
      var im = new Image(); imgs[n] = im;
      im.onload = got; im.onerror = function () { TEX.failed = true; got(); };
      im.src = '/assets/earth/' + n + '-' + k + '.jpg';
    });
  }

  Moment.prototype.earthShot = function (spin, view, r, t) {
    if (!TEX.ready) return null;
    var dpr = this.film ? 1 : Math.min(2, window.devicePixelRatio || 1);
    var S = Math.max(64, Math.min(this.film ? 1400 : 560, Math.round(r * 2 * dpr)));
    if (!this.eShot || this.eShot.width !== S) {
      this.eShot = document.createElement('canvas'); this.eShot.width = this.eShot.height = S;
      this.eCtx = this.eShot.getContext('2d'); this.eImg = this.eCtx.createImageData(S, S);
      // each pixel's direction on the sphere, as seen from here (x right, y up, z toward us)
      var n = S * S, R = S / 2; this.eN = new Float32Array(n * 3); this.eIn = new Uint8Array(n);
      for (var py = 0; py < S; py++) for (var px = 0; px < S; px++) {
        var i = py * S + px, x = (px + 0.5 - R) / R, y = -(py + 0.5 - R) / R, q = x * x + y * y;
        if (q <= 1) { this.eIn[i] = 1; this.eN[i * 3] = x; this.eN[i * 3 + 1] = y; this.eN[i * 3 + 2] = Math.sqrt(1 - q); }
      }
    }
    // The rotation from what we see to longitude and latitude, the same as the globe's outlines (d3 orthographic)
    var rad = Math.PI / 180, lean = (this.turn.kind === 'dec' ? -TILT : TILT) * rad, dphi = view * rad, dl = spin * rad;
    var cf = Math.cos(dphi), sf = Math.sin(dphi), cg = Math.cos(lean), sg = Math.sin(lean);
    function toGeo(vx, vy, vz) {
      var lp = Math.atan2(vx, vz), pp = Math.asin(Math.max(-1, Math.min(1, vy)));
      var cp = Math.cos(pp), x = Math.cos(lp) * cp, y = Math.sin(lp) * cp, z = Math.sin(pp), k = z * cg - y * sg;
      var lam = Math.atan2(y * cg + z * sg, x * cf + k * sf) - dl, phi = Math.asin(Math.max(-1, Math.min(1, k * cf - x * sf)));
      return [Math.cos(phi) * Math.cos(lam), Math.cos(phi) * Math.sin(lam), Math.sin(phi)];
    }
    var cx = toGeo(1, 0, 0), cy = toGeo(0, 1, 0), cz = toGeo(0, 0, 1);
    var N = this.eN, In = this.eIn, out = this.eImg.data, day = TEX.day, cl = TEX.clouds, nl = TEX.night, TW = TEX.w, TH = TEX.h;
    var drift = this.still ? 0 : t * 0.0009; // clouds drift a little on their own
    var TWO = 2 * Math.PI, n2 = S * S;
    for (var i = 0; i < n2; i++) {
      var o = i * 4;
      if (!In[i]) { out[o + 3] = 0; continue; }
      var vx = N[i * 3], vy = N[i * 3 + 1], vz = N[i * 3 + 2];
      var gx = cx[0] * vx + cy[0] * vy + cz[0] * vz, gy = cx[1] * vx + cy[1] * vy + cz[1] * vz, gz = cx[2] * vx + cy[2] * vy + cz[2] * vz;
      var lon = Math.atan2(gy, gx), lat = Math.asin(gz > 1 ? 1 : gz < -1 ? -1 : gz);
      var u = (lon / TWO + 0.5), v = (0.5 - lat / Math.PI);
      var tx = ((u * TW) | 0) % TW, ty = Math.min(TH - 1, (v * TH) | 0), ti = (ty * TW + tx) * 4;
      var cu = (((u + drift) % 1) * TW) | 0, ci = (ty * TW + cu) * 4;
      // Sun is far off to the left: daylight follows -x, with a soft twilight edge
      var lit = -vx, d = lit < -0.12 ? 0 : lit > 0.18 ? 1 : (lit + 0.12) / 0.3; d = d * d * (3 - 2 * d);
      var sh = 0.55 + 0.45 * Math.max(0, lit); // gentle shading toward the edge of the day side
      var c = cl[ci] / 255 * 0.92;
      var r0 = day[ti] * (1 - c) + 255 * c, g0 = day[ti + 1] * (1 - c) + 255 * c, b0 = day[ti + 2] * (1 - c) + 255 * c;
      var dayK = d * sh, nightK = (1 - d) * 0.13; // the night side softly visible, as in moonlight
      var rim = 1 - vz; rim = rim * rim * rim; // a thin blue haze where we look through more air
      // just the essence of city lights on the night side, dimmed where clouds pass over them
      var city = (1 - d) * nl[ti] / 255 * (1 - c * 0.8) * 110;
      out[o] = Math.min(255, r0 * (dayK + nightK) + 60 * rim * d + city);
      out[o + 1] = Math.min(255, g0 * (dayK + nightK) + 110 * rim * d + city * 0.78);
      out[o + 2] = Math.min(255, b0 * (dayK + nightK) * 1.08 + 200 * rim * d + 14 * (1 - d) + city * 0.45);
      out[o + 3] = 255;
    }
    this.eCtx.putImageData(this.eImg, 0, 0);
    return this.eShot;
  };

  function easeCubic(x) { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  // How each Being of the badge moves on their way in (from RR's Arrival)
  function motion(kind, t, i) {
    var s = Math.sin, a = i * 1.7, h;
    var m = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, sk: 0, op: 1 };
    if (kind === 'slither') { m.dx = 1.4 * s(1.3 * t + a); m.dy = 0.7 * s(2.6 * t + a); m.rot = 9 * s(1.3 * t + a + 0.6); m.sk = 11 * s(2.6 * t + a); }
    else if (kind === 'walk') { m.dy = -0.9 * Math.abs(s(2.4 * t + a)); m.rot = 4 * s(2.4 * t + a); m.dx = 0.8 * s(1.2 * t + a); }
    else if (kind === 'hop') { h = Math.abs(s(Math.PI * 1.15 * t + a)); m.dy = -2.6 * Math.pow(h, 0.8); m.rot = -7 * h; m.sy = 1 - 0.09 * (1 - h); m.sx = 1 + 0.05 * (1 - h); m.dx = 0.6 * s(0.7 * t + a); }
    else if (kind === 'fly') { m.dy = 1.6 * s(1.1 * t + a); m.dx = 2.4 * s(0.6 * t + a); m.rot = 7 * s(1.1 * t + a + 1); m.sy = 1 + 0.12 * s(7 * t + a); }
    else if (kind === 'swim') { m.rot = 13 * s(2.2 * t + a); m.dx = 1.6 * s(1.1 * t + a); m.dy = 0.9 * s(2.2 * t + a); m.sk = 6 * s(2.2 * t + a + 1); }
    else if (kind === 'scuttle') { m.dx = 0.7 * s(5 * t + a) + 1.0 * s(0.9 * t + a); m.dy = 0.5 * s(6.3 * t + a + 1) + 0.6 * s(0.7 * t + a); m.rot = 6 * s(3.1 * t + a); }
    else if (kind === 'flutter') { m.rot = 24 * s(0.9 * t + a); m.dx = 2.2 * s(0.9 * t + a); m.dy = 1.1 * s(1.8 * t + a); }
    else if (kind === 'sway') { m.rot = 11 * s(1.2 * t + a); }
    else if (kind === 'breathe') { m.sx = m.sy = 1 + 0.07 * s(1.6 * t + a); m.rot = 3 * s(0.8 * t + a); }
    else if (kind === 'drip') { m.dy = 0.9 * s(1.8 * t + a); m.sy = 1 + 0.1 * s(3.6 * t + a); m.sx = 1 - 0.06 * s(3.6 * t + a); m.rot = 6 * s(0.9 * t + a); }
    else if (kind === 'twinkle') { m.op = 0.7 + 0.3 * s(2.1 * t + a); m.rot = 5 * s(0.4 * t + a); }
    return m;
  }

  // ---- When to show ----
  var shown = null;
  function show(opts) {
    if (shown && !shown.closed) return shown;
    opts = opts || {};
    var now = Date.now();
    var turn = opts.turn || (opts.film ? turnNear(now) : nextTurn(now));
    loadGeo(!!opts.film, function () {
      // the film waits for Earth's imagery; on the website the globe shows at once and fills in when it arrives
      var go = function () { shown = new Moment({ turn: turn, film: opts.film, short: opts.short, page: opts.page }); if (opts.ready) opts.ready(shown); };
      if (opts.film) loadTextures(true, go); else { loadTextures(false, function () { if (shown && !shown.closed) shown.draw(); }); go(); }
    });
  }

  function seenKey(turn) { return 'rr-solstice-' + turn.key; }
  function maybeShow() {
    var q = '';
    try { q = location.search || ''; } catch (e) {}
    if (/[?&]solstice=1/.test(q)) return show();
    if (/^\/solstice(-film)?\/?$/.test(location.pathname)) return;
    // Someone arriving at a particular place (a becoming card, a group quest, a room, a sign-in from ReBe)
    // goes straight there; the Solstice moment waits for a plain arrival.
    if ((location.hash || '').length > 1) return;
    var now = Date.now(), turn = turnNear(now);
    // On the day of the December 2026 Solstice (from half a day before the turning until a day and a half after,
    // so the whole of 21 and 22 December in the Americas), the River's welcome is the film, with Raven's voice
    // and the music, once per visitor; it plays only when they choose.
    if (turn.key === FILM_TURN && now > turn.at - HALF_DAY && now < turn.at + 3 * HALF_DAY) {
      try {
        if (localStorage.getItem('rr-solstice-film-' + turn.key)) return;
        localStorage.setItem('rr-solstice-film-' + turn.key, '1');
      } catch (e) { /* without storage, it shows once per page load */ }
      var fs = document.createElement('script');
      fs.src = '/js/solstice-film.js?v=' + FILM_V;
      fs.onload = function () { if (window.RRSolsticeFilm) window.RRSolsticeFilm.open(); };
      document.head.appendChild(fs);
      return;
    }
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
    earthReady: function () { return TEX.ready || TEX.failed; },
    turns: TURNS
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', maybeShow); else maybeShow();
})();
