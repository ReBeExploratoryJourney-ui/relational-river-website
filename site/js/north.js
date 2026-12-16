/*
 * Which way is North? — the Relational River's orientation practice.
 *
 * 1. Any element with data-north becomes a small compass: a hand-drawn rose that, on a phone that allows it,
 *    turns so its North points North, and a playful guess ("Point where you think North is, then tap").
 *    The phone's heading is read only while the page is open, only after the visitor taps, and never kept
 *    or sent anywhere. On a computer (no compass) it says so kindly and points to the practices instead.
 * 2. Now and then (at most once a week, on about one visit in three), Raven lands on the River page with
 *    the question, leading to the Orienting stream. Only the date Raven last asked is kept, on this device.
 */
(function () {
  'use strict';
  var STILL = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ASKED = 'rr.north.asked';

  function heading(e) {
    if (typeof e.webkitCompassHeading === 'number') { return e.webkitCompassHeading; } // iPhone: degrees from North
    if (e.absolute && typeof e.alpha === 'number') { return (360 - e.alpha) % 360; } // Android, absolute frame
    return null;
  }

  function words(diff) {
    var a = Math.abs(diff);
    var side = diff > 0 ? 'right' : 'left';
    if (a <= 12) { return 'Right there. You found North.'; }
    if (a <= 35) { return 'Very close: North is just a little to your ' + side + '.'; }
    if (a <= 70) { return 'Nearly: North is about an eighth of a turn to your ' + side + '.'; }
    if (a <= 120) { return 'North is about a quarter turn to your ' + side + '.'; }
    if (a <= 160) { return 'North is well round to your ' + side + ', most of the way behind you.'; }
    return 'North is behind you. A lovely surprise: now you know where South is too.';
  }

  var ROSE = '<svg viewBox="0 0 120 120" aria-hidden="true" class="nr-rose"><g class="nr-turn">' +
    '<circle cx="60" cy="60" r="52" fill="#FBF7EF" stroke="#4A3726" stroke-width="1.2"/>' +
    '<circle cx="60" cy="60" r="46" fill="none" stroke="#4A3726" stroke-width="0.5" stroke-dasharray="2 3"/>' +
    '<path d="M60 60 L55 60 L60 14 Z" fill="#4A3726"/><path d="M60 60 L65 60 L60 14 Z" fill="#FBF7EF" stroke="#4A3726" stroke-width="0.6"/>' +
    '<path d="M60 60 L55 60 L60 106 Z" fill="#FBF7EF" stroke="#4A3726" stroke-width="0.6"/><path d="M60 60 L65 60 L60 106 Z" fill="#4A3726"/>' +
    '<path d="M60 60 L60 55 L104 60 Z" fill="#4A3726"/><path d="M60 60 L60 65 L104 60 Z" fill="#FBF7EF" stroke="#4A3726" stroke-width="0.6"/>' +
    '<path d="M60 60 L60 55 L16 60 Z" fill="#FBF7EF" stroke="#4A3726" stroke-width="0.6"/><path d="M60 60 L60 65 L16 60 Z" fill="#4A3726"/>' +
    '<circle cx="60" cy="60" r="4" fill="#E8C77A" stroke="#4A3726" stroke-width="0.8"/>' +
    '<text x="60" y="11" text-anchor="middle" font-size="11" font-family="Georgia, serif" font-style="italic" fill="#9E3B2C">N</text>' +
    '<text x="112" y="64" text-anchor="middle" font-size="9" font-family="Georgia, serif" font-style="italic" fill="#4A3726">E</text>' +
    '<text x="60" y="118" text-anchor="middle" font-size="9" font-family="Georgia, serif" font-style="italic" fill="#4A3726">S</text>' +
    '<text x="8" y="64" text-anchor="middle" font-size="9" font-family="Georgia, serif" font-style="italic" fill="#4A3726">W</text>' +
    '</g></svg>';

  function style() {
    if (document.getElementById('nr-style')) { return; }
    var s = document.createElement('style');
    s.id = 'nr-style';
    s.textContent = '.nr{display:flex;flex-wrap:wrap;gap:18px;align-items:center;font-family:Jost,sans-serif;color:#2F2B28}' +
      '.nr-rose{width:132px;height:132px;flex:0 0 auto}.nr-turn{transform-origin:60px 60px;transition:transform .25s ease-out}' +
      '.nr-side{flex:1 1 220px;display:flex;flex-direction:column;gap:8px}.nr-say{margin:0;font-size:16px;line-height:1.5}' +
      '.nr-btn{font:inherit;font-weight:600;font-size:16px;color:#2F2B28;background:#E6E2F2;border:1.5px solid #8C8178;border-radius:18px 22px 16px 24px;padding:10px 18px;min-height:44px;cursor:pointer;align-self:flex-start}' +
      '.nr-quiet{font-size:14px;font-style:italic;margin:0}' +
      '@media (prefers-reduced-motion: reduce){.nr-turn{transition:none}}' +
      '.nr-raven{position:fixed;left:16px;bottom:16px;z-index:60;max-width:330px;display:flex;gap:10px;align-items:flex-end;font-family:Jost,sans-serif;color:#2F2B28}' +
      '.nr-raven img{width:62px;height:auto;flex:0 0 auto}' +
      '.nr-bubble{background:#FCF8FA;border-radius:20px 24px 18px 6px;padding:14px 16px;box-shadow:0 10px 28px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:6px}' +
      '.nr-bubble b{font-family:"Averia Serif Libre",Georgia,serif;font-size:19px}.nr-bubble a,.nr-bubble button{font:inherit;font-size:15px;font-weight:600;color:#2F2B28;min-height:44px;display:inline-flex;align-items:center}' +
      '.nr-bubble button{background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;font-weight:400;font-style:italic}' +
      '.nr-in{animation:nrIn .9s ease-out both}@keyframes nrIn{from{opacity:0;transform:translate(-40px,30px) rotate(-8deg)}to{opacity:1;transform:none}}';
    document.head.appendChild(s);
  }

  function compass(el) {
    el.classList.add('nr');
    el.innerHTML = ROSE + '<div class="nr-side"><p class="nr-say" aria-live="polite">Stand still for a moment. Without looking at anything, which way do you feel North is?</p>' +
      '<button type="button" class="nr-btn">Turn on the compass</button>' +
      '<p class="nr-quiet">Your phone’s compass is read only while this page is open, and nothing is kept or sent anywhere.</p></div>';
    var turn = el.querySelector('.nr-turn'), say = el.querySelector('.nr-say'), btn = el.querySelector('.nr-btn');
    var now = null, mode = 'off', smooth = null;
    function onTurn(e) {
      var h = heading(e);
      if (h === null) { return; }
      smooth = smooth === null ? h : smooth + ((((h - smooth) % 360) + 540) % 360 - 180) * 0.25;
      now = (smooth + 360) % 360;
      if (turn) { turn.style.transform = 'rotate(' + (-now).toFixed(1) + 'deg)'; }
      if (mode === 'waiting') { mode = 'guess'; say.textContent = 'Now point the top of your phone where you think North is, then tap.'; btn.textContent = 'This way'; }
    }
    function listen() {
      window.addEventListener('deviceorientationabsolute', onTurn);
      window.addEventListener('deviceorientation', onTurn);
      mode = 'waiting';
      say.textContent = 'Listening for the compass… hold the phone flat for a moment.';
      setTimeout(function () {
        if (now === null) {
          mode = 'none';
          say.textContent = 'This device doesn’t share a compass with the page. No matter: Sun, shadows, stars, wind and moss can all tell you, in the practices below.';
          btn.style.display = 'none';
        }
      }, 2500);
    }
    btn.addEventListener('click', function () {
      if (mode === 'guess' && now !== null) {
        // The phone points "now" degrees from North; North is that far to the left (or right).
        var diff = now > 180 ? 360 - now : -now; // + means turn right to face North
        say.textContent = words(diff);
        mode = 'shown';
        btn.textContent = 'Guess again';
        return;
      }
      if (mode === 'shown') { mode = 'guess'; say.textContent = 'Turn away, close your eyes, turn slowly, and point again where you feel North is. Then tap.'; btn.textContent = 'This way'; return; }
      var D = window.DeviceOrientationEvent;
      if (D && typeof D.requestPermission === 'function') {
        D.requestPermission().then(function (r) { if (r === 'granted') { listen(); } else { say.textContent = 'That’s all right. The practices below need no compass at all.'; btn.style.display = 'none'; } }).catch(function () { say.textContent = 'The compass isn’t available here. The practices below need none.'; btn.style.display = 'none'; });
      } else if (D) { listen(); } else { say.textContent = 'This device has no compass to share. The practices below need none.'; btn.style.display = 'none'; }
    });
  }

  function ravenAsks() {
    var path = (location.pathname || '').replace(/\/index\.html$/, '').replace(/\/+$/, '');
    if (path !== '/flow') { return; }
    var last = 0;
    try { last = parseInt(localStorage.getItem(ASKED) || '0', 10) || 0; } catch (x) { return; }
    if (Date.now() - last < 7 * 864e5 || Math.random() > 0.34) { return; }
    try { localStorage.setItem(ASKED, String(Date.now())); } catch (x) {}
    setTimeout(function () {
      var box = document.createElement('aside');
      box.className = 'nr-raven' + (STILL ? '' : ' nr-in');
      box.setAttribute('aria-label', 'Raven asks a question');
      box.innerHTML = '<img src="/assets/raven-perched.svg" alt="Raven, perched" style="transform:rotate(' + (Math.random() > 0.5 ? 12 : -10) + 'deg)">' +
        '<div class="nr-bubble"><b>Which way is North?</b><span style="font-size:15px">Have a guess, before you look anything up.</span>' +
        '<a href="/tributaries#orienting">Find out, and play with it</a><button type="button">Not now</button></div>';
      document.body.appendChild(box);
      box.querySelector('button').addEventListener('click', function () { box.remove(); });
    }, 6000);
  }

  function start() {
    style();
    var els = document.querySelectorAll('[data-north]');
    for (var i = 0; i < els.length; i++) { if (!els[i].classList.contains('nr')) { compass(els[i]); } }
    ravenAsks();
  }
  // Pages render from a template after load; look again once they have.
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 400); }); } else { setTimeout(start, 400); }
  // Compasses can appear later (a tab or a card opening); give each one its rose as it arrives.
  function sweep() { var els = document.querySelectorAll('[data-north]:not(.nr)'); for (var i = 0; i < els.length; i++) { style(); compass(els[i]); } }
  if (window.MutationObserver) { new MutationObserver(function () { sweep(); }).observe(document.documentElement, { childList: true, subtree: true }); }
})();
