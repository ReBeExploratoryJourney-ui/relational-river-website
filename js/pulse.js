/*
 * RR's pulse: a gentle count of visits by people, for knowing roughly how many the River reaches.
 *
 * A visit is counted once per page load, and only when the page has been open and in view for
 * twenty seconds and someone has scrolled, tapped, clicked or typed. Automated visitors rarely
 * do both, so they are mostly left out.
 *
 * What is sent: the page's path, and where the visit came from (another site's name, or that it
 * came from within RR). RR's server turns that into a broad kind, such as "search" or "substack",
 * adds the country Cloudflare reports for the connection, and adds one to a daily total.
 * No cookie, nothing stored in the browser, no identifiers, and no IP address is ever kept.
 */
(function () {
  'use strict';
  try { if (navigator.webdriver) { return; } } catch (e) {}
  if (!window.fetch || location.protocol !== 'https:') { return; }
  var path = location.pathname.replace(/index\.html$/, '').replace(/\/+$/, '') || '/';
  var from = '';
  try {
    if (document.referrer) {
      var h = new URL(document.referrer).hostname.toLowerCase();
      from = h === location.hostname ? 'within' : h;
    }
  } catch (e) {}
  var seen = 0, moved = false, sent = false;
  var stir = function () { moved = true; };
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
    window.addEventListener(ev, stir, { passive: true, once: true });
  });
  var timer = setInterval(function () {
    if (document.visibilityState === 'visible') { seen += 1; }
    if (!sent && moved && seen >= 20) {
      sent = true; clearInterval(timer);
      try {
        fetch('/api/pulse', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ p: path, r: from }) }).catch(function () {});
      } catch (e) {}
    }
  }, 1000);
})();
